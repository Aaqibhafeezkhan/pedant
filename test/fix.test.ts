import { chmod, lstat, mkdtemp, readFile, rm, symlink, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import {
  applyFixesToFile,
  applyReplacementMap,
  countUnresolvedPlaceholders,
  validateReplacementMap
} from '../src/fix.js';

let directory = '';

afterEach(async () => {
  if (directory) await rm(directory, { recursive: true, force: true });
  directory = '';
});

describe('replacement maps', () => {
  it('accepts exact recognized placeholders and string values', () => {
    const replacements = validateReplacementMap({
      '{{customer_name}}': 'Northwind',
      '<API HOST>': 'api.example.test'
    });
    expect(replacements.get('{{customer_name}}')).toBe('Northwind');
    expect(replacements.get('<API HOST>')).toBe('api.example.test');
  });

  it('rejects invalid maps, keys and values', () => {
    expect(() => validateReplacementMap([])).toThrow('replacement map: expected an object');
    expect(() => validateReplacementMap({})).toThrow('expected at least one entry');
    expect(() => validateReplacementMap({ customer_name: 'Northwind' })).toThrow(
      'expected one exact recognized unresolved-template placeholder'
    );
    expect(() => validateReplacementMap({ '{{customer_name}}': 12 })).toThrow(
      'expected a string value'
    );
    expect(() => validateReplacementMap({ '{{a}}{{b}}': 'combined' })).toThrow(
      'expected one exact recognized unresolved-template placeholder'
    );
  });
});

describe('countUnresolvedPlaceholders', () => {
  it('counts only recognized placeholders outside fenced code blocks', () => {
    const fence = String.fromCharCode(96).repeat(3);
    const content = ['# Guide', '{{one}} {{two}}', fence + 'md', '{{ignored}}', fence].join('\n');
    expect(countUnresolvedPlaceholders(content)).toBe(2);
  });
});

describe('applyReplacementMap', () => {
  it('replaces only mapped placeholders outside fenced code and preserves line endings', () => {
    const fence = String.fromCharCode(96).repeat(3);
    const source = [
      '# Guide',
      'Use {{name}} and ' + '$' + '{account_id}; leave {{unknown}} unresolved.',
      fence + 'md',
      '{{name}}',
      fence,
      ''
    ].join('\r\n');
    const result = applyReplacementMap(
      source,
      new Map([
        ['{{name}}', 'Aqib'],
        ['$' + '{account_id}', 'acct-42']
      ])
    );
    expect(result.count).toBe(2);
    expect(result.content).toBe(
      [
        '# Guide',
        'Use Aqib and acct-42; leave {{unknown}} unresolved.',
        fence + 'md',
        '{{name}}',
        fence,
        ''
      ].join('\r\n')
    );
  });

  it('does not process placeholder text introduced by a replacement value', () => {
    const result = applyReplacementMap(
      '# Guide\n{{first}}\n',
      new Map([
        ['{{first}}', '{{second}}'],
        ['{{second}}', 'resolved']
      ])
    );
    expect(result.content).toBe('# Guide\n{{second}}\n');
    expect(result.count).toBe(1);
  });
});

describe('applyFixesToFile', () => {
  it('writes replacements atomically and preserves executable permissions', async () => {
    directory = await mkdtemp(join(tmpdir(), 'pedant-fix-'));
    const path = join(directory, 'AGENTS.md');
    await writeFile(path, '# Guide\nUse {{command}}.\n', 'utf8');
    await chmod(path, 0o755);
    const count = await applyFixesToFile(path, new Map([['{{command}}', 'npm run check']]));
    expect(count).toBe(1);
    expect(await readFile(path, 'utf8')).toBe('# Guide\nUse npm run check.\n');
    expect((await lstat(path)).mode & 0o777).toBe(0o755);
  });

  it('refuses to replace a symbolic link', async () => {
    directory = await mkdtemp(join(tmpdir(), 'pedant-fix-'));
    const target = join(directory, 'target.md');
    const link = join(directory, 'link.md');
    await writeFile(target, '# Guide\n{{name}}\n', 'utf8');
    await symlink(target, link);
    await expect(
      applyFixesToFile(link, new Map([['{{name}}', 'Aqib']]))
    ).rejects.toThrow('refusing to modify a non-regular file');
    expect(await readFile(target, 'utf8')).toBe('# Guide\n{{name}}\n');
  });
});
