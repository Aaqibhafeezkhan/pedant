import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import process from 'node:process';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { runCli } from '../src/cli.js';

let directory = '';
let originalDirectory = '';

afterEach(async () => {
  if (originalDirectory) process.chdir(originalDirectory);
  if (directory) await rm(directory, { recursive: true, force: true });
  directory = '';
  originalDirectory = '';
});

describe('CLI output and replacement mode', () => {
  it(
    'applies mapped placeholders, preserves fenced code and reports unmapped placeholders',
    async () => {
      directory = await mkdtemp(join(tmpdir(), 'pedant-cli-fix-'));
      originalDirectory = process.cwd();
      const output: string[] = [];
      const stdout = vi.spyOn(process.stdout, 'write').mockImplementation(
        ((chunk: string | Uint8Array) => {
          output.push(typeof chunk === 'string' ? chunk : Buffer.from(chunk).toString('utf8'));
          return true;
        }) as typeof process.stdout.write
      );
      const fence = String.fromCharCode(96).repeat(3);
      try {
        process.chdir(directory);
        await writeFile(
          join(directory, 'AGENTS.md'),
          [
            '# Guide',
            'Use {{name}} and {{unmapped}}.',
            fence + 'md',
            '{{name}}',
            fence,
            ''
          ].join('\n'),
          'utf8'
        );
        await writeFile(
          join(directory, 'replacements.json'),
          JSON.stringify({ '{{name}}': 'Aqib' }),
          'utf8'
        );
        const exitCode = await runCli([
          'check',
          'AGENTS.md',
          '--fix',
          'replacements.json',
          '--format',
          'json'
        ]);
        expect(exitCode).toBe(1);
        expect(await readFile(join(directory, 'AGENTS.md'), 'utf8')).toBe(
          ['# Guide', 'Use Aqib and {{unmapped}}.', fence + 'md', '{{name}}', fence, ''].join('\n')
        );
        const results = JSON.parse(output.join(''));
        const unresolved = results
          .flatMap((file: { diagnostics: { ruleId: string; line: number }[] }) => file.diagnostics)
          .filter(
            (finding: { ruleId: string }) =>
              finding.ruleId === 'unresolved-template-variable'
          );
        expect(unresolved).toHaveLength(1);
        expect(unresolved[0].line).toBe(2);
      } finally {
        stdout.mockRestore();
      }
    }
  );

  it('rejects a malformed map without changing the target file', async () => {
    directory = await mkdtemp(join(tmpdir(), 'pedant-cli-fix-'));
    originalDirectory = process.cwd();
    const stderr = vi.spyOn(process.stderr, 'write').mockImplementation(
      (() => true) as typeof process.stderr.write
    );
    try {
      process.chdir(directory);
      await writeFile(join(directory, 'AGENTS.md'), '# Guide\nUse {{name}}.\n', 'utf8');
      await writeFile(join(directory, 'replacements.json'), JSON.stringify({ name: 'Aqib' }));
      const exitCode = await runCli(['check', 'AGENTS.md', '--fix', 'replacements.json']);
      expect(exitCode).toBe(2);
      expect(await readFile(join(directory, 'AGENTS.md'), 'utf8')).toBe(
        '# Guide\nUse {{name}}.\n'
      );
    } finally {
      stderr.mockRestore();
    }
  });

  it('reports unmapped placeholders even when the lint rule is disabled', async () => {
    directory = await mkdtemp(join(tmpdir(), 'pedant-cli-fix-disabled-'));
    originalDirectory = process.cwd();
    const errors: string[] = [];
    const stderr = vi.spyOn(process.stderr, 'write').mockImplementation(
      ((chunk: string | Uint8Array) => {
        errors.push(typeof chunk === 'string' ? chunk : Buffer.from(chunk).toString('utf8'));
        return true;
      }) as typeof process.stderr.write
    );
    try {
      process.chdir(directory);
      await writeFile(join(directory, 'AGENTS.md'), '# Guide\nUse {{unmapped}}.\n');
      await writeFile(
        join(directory, 'pedant.config.json'),
        JSON.stringify({ rules: { 'unresolved-template-variable': 'off' } })
      );
      await writeFile(
        join(directory, 'replacements.json'),
        JSON.stringify({ '{{other}}': 'unused' })
      );
      const exitCode = await runCli([
        'check',
        'AGENTS.md',
        '--fix',
        'replacements.json',
        '--config',
        'pedant.config.json'
      ]);
      expect(exitCode).toBe(0);
      expect(errors.join('')).toContain('1 unresolved placeholder(s) remain');
    } finally {
      stderr.mockRestore();
    }
  });

  it('loads inherited configuration relative to the child config file', async () => {
    directory = await mkdtemp(join(tmpdir(), 'pedant-cli-config-'));
    originalDirectory = process.cwd();
    const configs = join(directory, 'configs');
    await mkdir(configs);
    const stdout = vi.spyOn(process.stdout, 'write').mockImplementation(
      (() => true) as typeof process.stdout.write
    );
    try {
      process.chdir(directory);
      await writeFile(join(directory, 'AGENTS.md'), 'Instructions without a title.\n');
      await writeFile(
        join(configs, 'base.json'),
        JSON.stringify({ rules: { 'missing-title': 'off' } })
      );
      await writeFile(
        join(configs, 'child.json'),
        JSON.stringify({ extends: './base.json' })
      );
      const exitCode = await runCli([
        'check',
        'AGENTS.md',
        '--config',
        'configs/child.json',
        '--max-warnings',
        '0'
      ]);
      expect(exitCode).toBe(0);
    } finally {
      stdout.mockRestore();
    }
  });

  it('emits SARIF 2.1.0 when selected from the check command', async () => {
    directory = await mkdtemp(join(tmpdir(), 'pedant-cli-sarif-'));
    originalDirectory = process.cwd();
    const output: string[] = [];
    const stdout = vi.spyOn(process.stdout, 'write').mockImplementation(
      ((chunk: string | Uint8Array) => {
        output.push(typeof chunk === 'string' ? chunk : Buffer.from(chunk).toString('utf8'));
        return true;
      }) as typeof process.stdout.write
    );
    try {
      process.chdir(directory);
      await writeFile(join(directory, 'AGENTS.md'), '# Guide\nUse the configured endpoint.\n');
      const exitCode = await runCli(['check', 'AGENTS.md', '--format', 'sarif']);
      expect(exitCode).toBe(0);
      expect(JSON.parse(output.join('')).version).toBe('2.1.0');
    } finally {
      stdout.mockRestore();
    }
  });
});
