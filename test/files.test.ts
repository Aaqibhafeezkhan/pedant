import { mkdtemp, mkdir, writeFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, posix, win32 } from 'node:path';
import process from 'node:process';
import { afterEach, describe, expect, it } from 'vitest';
import { discoverFiles, isInstructionFile, isPathInside, loadPedantIgnore } from '../src/files.js';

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

  it('discovers MDX files through an included directory', async () => {
    directory = await mkdtemp(join(tmpdir(), 'pedant-'));
    await mkdir(join(directory, 'nested'));
    const markdown = join(directory, 'nested', 'guide.md');
    const mdx = join(directory, 'nested', 'guide.mdx');
    await writeFile(markdown, '# Markdown');
    await writeFile(mdx, '# MDX');
    await writeFile(join(directory, 'nested', 'notes.txt'), '# Not an instruction file');
    const result = await discoverFiles([directory]);
    expect(result).toEqual([markdown, mdx]);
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
    expect(isInstructionFile('guide.mdx')).toBe(true);
    expect(isInstructionFile('guide.MDX')).toBe(true);
    expect(isInstructionFile('plain.txt')).toBe(false);
  });
});

describe('isPathInside', () => {
  it('matches Windows drive-letter paths and backslash separators', () => {
    const base = 'C:\\repo\\generated';
    expect(isPathInside(base, 'C:\\repo\\generated', win32)).toBe(true);
    expect(isPathInside(base, 'C:\\repo\\generated\\nested\\file.md', win32)).toBe(true);
    expect(isPathInside(base, 'c:\\repo\\GENERATED\\file.md', win32)).toBe(true);
    expect(isPathInside(base, 'C:\\repo\\generated-extra\\file.md', win32)).toBe(false);
    expect(isPathInside(base, 'C:\\repo\\other\\file.md', win32)).toBe(false);
    expect(isPathInside(base, 'C:\\repo\\generated\\..\\secret.md', win32)).toBe(false);
    expect(isPathInside(base, 'D:\\repo\\generated\\file.md', win32)).toBe(false);
  });

  it('matches POSIX paths and parent-directory boundaries', () => {
    const base = '/repo/generated';
    expect(isPathInside(base, '/repo/generated/file.md', posix)).toBe(true);
    expect(isPathInside(base, '/repo/generated/nested/file.md', posix)).toBe(true);
    expect(isPathInside(base, '/repo/generated-extra/file.md', posix)).toBe(false);
    expect(isPathInside(base, '/repo/generated/../secret.md', posix)).toBe(false);
    expect(isPathInside(base, '/repo', posix)).toBe(false);
  });
});

describe('loadPedantIgnore', () => {
  it('returns an empty list when the file is missing', async () => {
    directory = await mkdtemp(join(tmpdir(), 'pedant-'));
    process.chdir(directory);
    await expect(loadPedantIgnore()).resolves.toEqual([]);
  });

  it('trims entries, skips blank lines and resolves paths from the working directory', async () => {
    directory = await mkdtemp(join(tmpdir(), 'pedant-'));
    process.chdir(directory);
    await writeFile(join(directory, '.pedantignore'), '\n  generated  \r\n\tprivate.md\t\n');
    await expect(loadPedantIgnore()).resolves.toEqual([
      join(directory, 'generated'),
      join(directory, 'private.md')
    ]);
  });

  it('rejects unsupported glob syntax with the source line', async () => {
    directory = await mkdtemp(join(tmpdir(), 'pedant-'));
    process.chdir(directory);
    await writeFile(join(directory, '.pedantignore'), 'generated\n**/*.md\n');
    await expect(loadPedantIgnore()).rejects.toThrow(
      '.pedantignore line 2: glob patterns are not supported'
    );
  });

  it('excludes files and directories alongside config ignore paths', async () => {
    directory = await mkdtemp(join(tmpdir(), 'pedant-'));
    await mkdir(join(directory, 'generated'));
    await writeFile(join(directory, 'keep.md'), '# Keep');
    await writeFile(join(directory, 'drop.md'), '# Drop');
    await writeFile(join(directory, 'generated', 'output.md'), '# Generated');
    await writeFile(join(directory, '.pedantignore'), 'generated\n');
    process.chdir(directory);
    const fileEntries = await loadPedantIgnore();
    const files = await discoverFiles(
      [directory],
      [],
      [...fileEntries, join(directory, 'drop.md')]
    );
    expect(files).toEqual([join(directory, 'keep.md')]);
  });

  it('ignores a directory without excluding a sibling with the same prefix', async () => {
    directory = await mkdtemp(join(tmpdir(), 'pedant-'));
    await mkdir(join(directory, 'generated'));
    await mkdir(join(directory, 'generated-extra'));
    await writeFile(join(directory, 'keep.md'), '# Keep');
    await writeFile(join(directory, 'generated', 'output.md'), '# Generated');
    await writeFile(join(directory, 'generated-extra', 'sibling.md'), '# Sibling');
    await writeFile(join(directory, '.pedantignore'), 'generated\n');
    process.chdir(directory);
    const files = await discoverFiles([directory], [], await loadPedantIgnore());
    expect(files).toEqual([
      join(directory, 'generated-extra', 'sibling.md'),
      join(directory, 'keep.md')
    ]);
  });

  it('normalizes backslash separators in ignore entries', async () => {
    directory = await mkdtemp(join(tmpdir(), 'pedant-'));
    await mkdir(join(directory, 'generated', 'nested'), { recursive: true });
    await mkdir(join(directory, 'generated', 'nested-extra'), { recursive: true });
    await writeFile(join(directory, 'keep.md'), '# Keep');
    await writeFile(join(directory, 'generated', 'nested', 'drop.md'), '# Drop');
    await writeFile(join(directory, 'generated', 'nested-extra', 'keep.md'), '# Keep');
    await writeFile(join(directory, '.pedantignore'), 'generated\\nested\r\n');
    process.chdir(directory);
    const files = await discoverFiles([directory], [], await loadPedantIgnore());
    expect(files).toEqual([
      join(directory, 'generated', 'nested-extra', 'keep.md'),
      join(directory, 'keep.md')
    ]);
  });
});
