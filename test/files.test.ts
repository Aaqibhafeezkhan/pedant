import { mkdtemp, mkdir, writeFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import process from 'node:process';
import { afterEach, describe, expect, it } from 'vitest';
import { discoverFiles, isInstructionFile } from '../src/files.js';

let directory = '';
let originalDirectory = process.cwd();
afterEach(async () => {
  process.chdir(originalDirectory);
  if (directory) await rm(directory, { recursive: true, force: true });
  directory = '';
  originalDirectory = process.cwd();
});

describe('discoverFiles', () => {
  it('finds default instruction files recursively and skips generated directories', async () => {
    directory = await mkdtemp(join(tmpdir(), 'pedant-'));
    await mkdir(join(directory, 'nested'));
    await mkdir(join(directory, 'node_modules'));
    await mkdir(join(directory, '.github'));
    await writeFile(join(directory, 'AGENTS.md'), '# Root');
    await writeFile(join(directory, 'nested', 'demo.prompt.md'), '# Prompt');
    await writeFile(join(directory, '.github', 'copilot-instructions.md'), '# Copilot');
    await writeFile(join(directory, 'nested', 'copilot-instructions.md'), '# Not a default target');
    await writeFile(join(directory, 'node_modules', 'CLAUDE.md'), '# Ignored');
    process.chdir(directory);
    const result = await discoverFiles([], [], []);
    expect(result.map((path) => path.slice(directory.length + 1).replaceAll('\\', '/'))).toEqual([
      '.github/copilot-instructions.md',
      'AGENTS.md',
      'nested/demo.prompt.md'
    ]);
  });
  it('uses explicit file paths and excludes configured ignore paths', async () => {
    directory = await mkdtemp(join(tmpdir(), 'pedant-'));
    const kept = join(directory, 'one.md');
    const dropped = join(directory, 'two.md');
    await writeFile(kept, '# One');
    await writeFile(dropped, '# Two');
    expect(await discoverFiles([directory], [], [dropped])).toEqual([kept]);
  });
  it('accepts an explicitly named file regardless of extension', async () => {
    directory = await mkdtemp(join(tmpdir(), 'pedant-'));
    const target = join(directory, 'instructions.txt');
    await writeFile(target, 'Use the approved endpoint.');
    expect(await discoverFiles([target])).toEqual([target]);
  });
  it('recognizes named files and prompt suffixes', () => {
    expect(isInstructionFile('AGENTS.md')).toBe(true);
    expect(isInstructionFile('sample.system.md')).toBe(true);
    expect(isInstructionFile('plain.txt')).toBe(false);
  });
});
