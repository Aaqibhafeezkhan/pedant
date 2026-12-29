import { mkdtemp, mkdir, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { loadConfig, validateConfig } from '../src/config.js';

let directory = '';

afterEach(async () => {
  if (directory) await rm(directory, { recursive: true, force: true });
  directory = '';
});

describe('configuration inheritance', () => {
  it(
    'resolves nested extends paths relative to each declaring file and merges child values',
    async () => {
      directory = await mkdtemp(join(tmpdir(), 'pedant-config-'));
      const nested = join(directory, 'nested');
      await mkdir(nested);

      await writeFile(
        join(directory, 'base.json'),
        JSON.stringify({
          rules: { 'missing-title': 'off', 'vague-instruction': 'warn' },
          include: ['base-docs'],
          ignore: ['generated'],
          overrides: [{ paths: ['docs'], rules: { 'excessive-length': 'off' } }]
        })
      );
      await writeFile(
        join(nested, 'middle.json'),
        JSON.stringify({
          extends: '../base.json',
          rules: { 'missing-title': 'error' },
          include: ['nested-docs'],
          overrides: [{ paths: ['docs/api'], rules: { 'missing-title': 'warn' } }]
        })
      );
      const childPath = join(directory, 'child.json');
      await writeFile(
        childPath,
        JSON.stringify({
          extends: './nested/middle.json',
          rules: { 'missing-title': 'warn' },
          ignore: ['dist']
        })
      );

      await expect(loadConfig(childPath)).resolves.toEqual({
        rules: { 'missing-title': 'warn', 'vague-instruction': 'warn' },
        include: ['nested-docs'],
        ignore: ['dist'],
        overrides: [
          { paths: ['docs'], rules: { 'excessive-length': 'off' } },
          { paths: ['docs/api'], rules: { 'missing-title': 'warn' } }
        ]
      });
    }
  );

  it('inherits include and ignore arrays when a child does not declare them', async () => {
    directory = await mkdtemp(join(tmpdir(), 'pedant-config-'));
    const parentPath = join(directory, 'parent.json');
    const childPath = join(directory, 'child.json');
    await writeFile(parentPath, JSON.stringify({ include: ['instructions'], ignore: ['vendor'] }));
    await writeFile(childPath, JSON.stringify({ extends: './parent.json' }));
    await expect(loadConfig(childPath)).resolves.toMatchObject({
      include: ['instructions'],
      ignore: ['vendor']
    });
  });

  it('allows an explicitly empty child array to replace its inherited array', async () => {
    directory = await mkdtemp(join(tmpdir(), 'pedant-config-'));
    const parentPath = join(directory, 'parent.json');
    const childPath = join(directory, 'child.json');
    await writeFile(
      parentPath,
      JSON.stringify({ include: ['instructions'], ignore: ['vendor'] })
    );
    await writeFile(
      childPath,
      JSON.stringify({ extends: './parent.json', include: [], ignore: [] })
    );
    await expect(loadConfig(childPath)).resolves.toMatchObject({ include: [], ignore: [] });
  });

  it('reports a readable chain when inheritance contains a cycle', async () => {
    directory = await mkdtemp(join(tmpdir(), 'pedant-config-'));
    const first = join(directory, 'first.json');
    const second = join(directory, 'second.json');
    await writeFile(first, JSON.stringify({ extends: './second.json' }));
    await writeFile(second, JSON.stringify({ extends: './first.json' }));
    await expect(loadConfig(first)).rejects.toThrow(first + ' -> ' + second + ' -> ' + first);
  });

  it('validates the extends value before attempting to read a parent', () => {
    expect(validateConfig({ extends: './base.json' }).extends).toBe('./base.json');
    expect(() => validateConfig({ extends: '' })).toThrow('config.extends');
    expect(() => validateConfig({ extends: 12 })).toThrow('config.extends');
    expect(() => validateConfig({ extends: '/tmp/base.json' })).toThrow('relative file path');
    expect(() => validateConfig({ extends: 'configs/*.json' })).toThrow('glob patterns');
  });

  it('reports a missing inherited config file', async () => {
    directory = await mkdtemp(join(tmpdir(), 'pedant-config-'));
    const childPath = join(directory, 'child.json');
    await writeFile(childPath, JSON.stringify({ extends: './missing.json' }));
    await expect(loadConfig(childPath)).rejects.toThrow('config: cannot read');
  });
});
