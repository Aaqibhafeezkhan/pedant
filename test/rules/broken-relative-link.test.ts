import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { lintText } from '../helpers.js';

let directory = '';

afterEach(async () => {
  if (directory) await rm(directory, { recursive: true, force: true });
  directory = '';
});

describe('broken-relative-link', () => {
  it('reports each failing input at the expected line', () => {
    const cases = [
      ['# Guide\n[Missing](not-here.md)', 2],
      ['# Guide\n[Malformed](%E0%A4%A)', 2]
    ];
    for (const [input, expectedLine] of cases)
      expect(lintText('broken-relative-link', input).map((finding) => finding.line)).toContain(
        expectedLine
      );
  });
  it('accepts each passing input', () => {
    const cases = [
      '# Guide\n[Home](#guide)',
      '[README](README.md)',
      '[External](https://example.com)',
      '[Root](/guide.md)'
    ];
    for (const input of cases) expect(lintText('broken-relative-link', input)).toHaveLength(0);
  });

  it('resolves links relative to the document and handles parent traversal', async () => {
    directory = await mkdtemp(join(tmpdir(), 'pedant-links-'));
    await mkdir(join(directory, 'docs'));
    await mkdir(join(directory, 'guides', 'nested'), { recursive: true });
    await writeFile(join(directory, 'docs', 'guide.md'), '# Guide');
    await writeFile(join(directory, 'README.md'), '# Root');
    const filePath = join(directory, 'guides', 'nested', 'AGENTS.md');
    const passing =
      '# Doc\n[Guide](../../docs/guide.md)\n[Root](../../README.md)\n[Query](../../docs/guide.md?x=1#top)';
    expect(lintText('broken-relative-link', passing, {}, filePath)).toHaveLength(0);
    const failing = '# Doc\n[Missing](../../docs/missing.md)\n[Outside](../../../outside.md)';
    expect(
      lintText('broken-relative-link', failing, {}, filePath).map((finding) => finding.line)
    ).toEqual([2, 3]);
  });

  it('treats backslash separators in link targets as path separators', async () => {
    directory = await mkdtemp(join(tmpdir(), 'pedant-links-'));
    await mkdir(join(directory, 'docs'));
    await writeFile(join(directory, 'docs', 'guide.md'), '# Guide');
    const filePath = join(directory, 'AGENTS.md');
    const windowsLink = '# Doc\n[Guide](docs\\guide.md)';
    expect(lintText('broken-relative-link', windowsLink, {}, filePath)).toHaveLength(0);
    const missing = '# Doc\n[Missing](docs\\missing.md)';
    expect(
      lintText('broken-relative-link', missing, {}, filePath).map((finding) => finding.line)
    ).toEqual([2]);
  });

  it('skips drive-qualified, backslash-rooted and URL link targets', () => {
    const cases = [
      '# Doc\n[Drive](C:\\docs\\guide.md)',
      '# Doc\n[Rooted](\\guide.md)',
      '# Doc\n[Scheme](file:///tmp/guide.md)'
    ];
    for (const input of cases) expect(lintText('broken-relative-link', input)).toHaveLength(0);
  });
});
