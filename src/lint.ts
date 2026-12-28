import { readFile } from 'node:fs/promises';
import { relative, resolve, sep } from 'node:path';
import process from 'node:process';
import type { PedantConfig } from './config.js';
import { parseDocument } from './document.js';
import { matchesPathPattern } from './files.js';
import { rules } from './rules/index.js';
import type { Diagnostic, FileResult, RuleOptions, Severity } from './types.js';

export interface LintOptions extends RuleOptions {
  severities?: Record<string, Severity>;
}

export function resolveSeverities(
  config: Pick<PedantConfig, 'rules' | 'overrides'>,
  filePath: string,
  root = process.cwd()
): Record<string, Severity> {
  const severities: Record<string, Severity> = { ...config.rules };
  const relativePath = relative(root, resolve(root, filePath)).split(sep).join('/');
  if (relativePath === '..' || relativePath.startsWith('../')) return severities;
  for (const override of config.overrides ?? []) {
    if (override.paths.some((pattern) => matchesPathPattern(pattern, relativePath)))
      Object.assign(severities, override.rules);
  }
  return severities;
}

export function lintText(text: string, options: LintOptions = {}, filePath?: string): Diagnostic[] {
  const doc = parseDocument(text, filePath);
  const disabledUntilEnd = new Map<string, number>();
  const disabledNextLine = new Map<string, Set<number>>();
  for (const line of doc.lines) {
    if (doc.isInCodeBlock(line.number)) continue;
    const persistent = line.text.match(/<!--\s*pedant-disable\s+([a-z0-9-]+)\s*-->/);
    const oneLine = line.text.match(/<!--\s*pedant-disable-next-line\s+([a-z0-9-]+)\s*-->/);
    if (persistent && !disabledUntilEnd.has(persistent[1]))
      disabledUntilEnd.set(persistent[1], line.number);
    if (oneLine) {
      const entries = disabledNextLine.get(oneLine[1]) ?? new Set<number>();
      entries.add(line.number + 1);
      disabledNextLine.set(oneLine[1], entries);
    }
  }
  const diagnostics: Diagnostic[] = [];
  for (const rule of rules) {
    const severity = options.severities?.[rule.id] ?? rule.meta.defaultSeverity;
    if (severity === 'off') continue;
    for (const finding of rule.check(doc, options)) {
      const directiveLine = disabledUntilEnd.get(rule.id);
      if (directiveLine !== undefined && finding.line > directiveLine) continue;
      if (disabledNextLine.get(rule.id)?.has(finding.line)) continue;
      diagnostics.push({ ...finding, severity });
    }
  }
  return diagnostics.sort(
    (left, right) =>
      left.line - right.line ||
      left.column - right.column ||
      left.ruleId.localeCompare(right.ruleId)
  );
}

export async function lintFile(path: string, options: LintOptions = {}): Promise<FileResult> {
  const text = await readFile(path, 'utf8');
  return { path, diagnostics: lintText(text, options, path) };
}
