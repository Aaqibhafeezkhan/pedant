#!/usr/bin/env node
import process from 'node:process';
import { existsSync } from 'node:fs';
import { writeFile } from 'node:fs/promises';
import { parseArgs } from 'node:util';
import { relative, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { validateConfig, loadConfig } from './config.js';
import { discoverFiles, loadPedantIgnore } from './files.js';
import { formatJson, formatText } from './format.js';
import { lintFile, resolveSeverities } from './lint.js';
import { rules, rulesById } from './rules/index.js';

const version = '0.1.0';
const help = `pedant ${version}

Usage:
  pedant check [paths...] [--format text|json] [--config <path>] [--max-warnings <n>] [--no-color]
  pedant rules
  pedant explain <rule-id>
  pedant init
  pedant --help
  pedant --version`;

export async function runCli(args: string[]): Promise<number> {
  try {
    if (args.includes('--help') || args.includes('-h')) {
      process.stdout.write(`${help}\n`);
      return 0;
    }
    if (args.includes('--version') || args.includes('-v')) {
      process.stdout.write(`${version}\n`);
      return 0;
    }
    const command = args[0];
    if (command === 'rules') {
      if (args.length !== 1) throw new Error('rules: unexpected arguments');
      for (const rule of rules)
        process.stdout.write(`${rule.id}  ${rule.meta.defaultSeverity}  ${rule.meta.summary}\n`);
      return 0;
    }
    if (command === 'explain') {
      const id = args[1];
      if (!id || args.length !== 2) throw new Error('explain: expected exactly one rule id');
      const rule = rulesById.get(id);
      if (!rule) throw new Error(`explain: unknown rule id "${id}"`);
      process.stdout.write(
        `${rule.id}\n${rule.meta.summary}\n\nWhy it matters\n${rule.meta.rationale}\n\nBad example\n${rule.meta.badExample}\n\nGood example\n${rule.meta.goodExample}\n`
      );
      return 0;
    }
    if (command === 'init') {
      if (args.length !== 1) throw new Error('init: unexpected arguments');
      const path = resolve('pedant.config.json');
      if (existsSync(path)) throw new Error('init: refusing to overwrite pedant.config.json');
      const config = {
        rules: Object.fromEntries(rules.map((rule) => [rule.id, rule.meta.defaultSeverity])),
        include: [],
        ignore: []
      };
      await writeFile(path, `${JSON.stringify(config, null, 2)}\n`, { flag: 'wx' });
      process.stdout.write('Created pedant.config.json\n');
      return 0;
    }
    if (command !== 'check') throw new Error(`unknown command "${command ?? ''}"`);
    const parsed = parseArgs({
      args: args.slice(1),
      options: {
        format: { type: 'string', default: 'text' },
        config: { type: 'string' },
        'max-warnings': { type: 'string' },
        'no-color': { type: 'boolean', default: false }
      },
      allowPositionals: true,
      strict: true
    });
    const format = parsed.values.format;
    if (format !== 'text' && format !== 'json')
      throw new Error('--format: expected "text" or "json"');
    const maxWarningsValue = parsed.values['max-warnings'];
    const maximum =
      maxWarningsValue === undefined ? Number.POSITIVE_INFINITY : Number(maxWarningsValue);
    if (maxWarningsValue !== undefined && (!Number.isInteger(maximum) || maximum < 0))
      throw new Error('--max-warnings: expected a non-negative integer');
    const config = parsed.values.config
      ? await loadConfig(resolve(parsed.values.config))
      : validateConfig({});
    const fileIgnore = await loadPedantIgnore();
    const filePaths = await discoverFiles(parsed.positionals, config.include, [
      ...config.ignore,
      ...fileIgnore
    ]);
    const results = await Promise.all(
      filePaths.map((path) => lintFile(path, { severities: resolveSeverities(config, path) }))
    );
    for (const result of results) result.path = relative(process.cwd(), result.path) || '.';
    process.stdout.write(`${format === 'json' ? formatJson(results) : formatText(results)}\n`);
    const errorCount = results
      .flatMap((result) => result.diagnostics)
      .filter((finding) => finding.severity === 'error').length;
    const warningCount = results
      .flatMap((result) => result.diagnostics)
      .filter((finding) => finding.severity === 'warn').length;
    return errorCount > 0 || warningCount > maximum ? 1 : 0;
  } catch (error) {
    process.stderr.write(`${error instanceof Error ? error.message : String(error)}\n`);
    return 2;
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href)
  runCli(process.argv.slice(2)).then((code) => {
    process.exitCode = code;
  });
