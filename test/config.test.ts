import { describe, expect, it } from 'vitest';
import { validateConfig } from '../src/config.js';

describe('validateConfig', () => {
  it('accepts valid rules, include and ignore paths', () => {
    expect(
      validateConfig({
        rules: { 'missing-title': 'off' },
        include: ['AGENTS.md'],
        ignore: ['vendor']
      })
    ).toEqual({ rules: { 'missing-title': 'off' }, include: ['AGENTS.md'], ignore: ['vendor'] });
  });
  it.each([null, [], 'wrong'])('rejects a non-object root', (value) =>
    expect(() => validateConfig(value)).toThrow('config: expected an object')
  );
  it('reports unknown keys and invalid values precisely', () => {
    expect(() => validateConfig({ extra: true })).toThrow('config.extra');
    expect(() => validateConfig({ rules: { unknown: 'warn' } })).toThrow('config.rules.unknown');
    expect(() => validateConfig({ rules: { 'missing-title': 'bad' } })).toThrow(
      'config.rules.missing-title'
    );
    expect(() => validateConfig({ rules: [] })).toThrow('config.rules');
  });
  it('validates include and ignore arrays without accepting globs', () => {
    expect(() => validateConfig({ include: 'AGENTS.md' })).toThrow('config.include');
    expect(() => validateConfig({ ignore: [''] })).toThrow('config.ignore[0]');
    expect(() => validateConfig({ include: ['**/*.md'] })).toThrow('glob patterns');
    expect(() => validateConfig({ ignore: ['docs/?'] })).toThrow('config.ignore[0]');
  });
});
