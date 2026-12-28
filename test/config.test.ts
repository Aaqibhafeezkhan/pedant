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
    ).toEqual({
      rules: { 'missing-title': 'off' },
      include: ['AGENTS.md'],
      ignore: ['vendor'],
      overrides: []
    });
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
  it('accepts overrides and normalizes their relative paths', () => {
    const config = validateConfig({
      rules: { 'missing-title': 'off' },
      overrides: [
        {
          paths: ['./docs/', 'prompts\\review.prompt.md', 'docs//api/'],
          rules: { 'excessive-length': 'off' }
        },
        { paths: ['docs/api'], rules: { 'missing-title': 'error' } }
      ]
    });
    expect(config.overrides).toEqual([
      {
        paths: ['docs', 'prompts/review.prompt.md', 'docs/api'],
        rules: { 'excessive-length': 'off' }
      },
      { paths: ['docs/api'], rules: { 'missing-title': 'error' } }
    ]);
  });
  it('rejects malformed override entries', () => {
    expect(() => validateConfig({ overrides: {} })).toThrow('config.overrides: expected an array');
    expect(() => validateConfig({ overrides: ['docs'] })).toThrow(
      'config.overrides[0]: expected an object'
    );
    expect(() =>
      validateConfig({ overrides: [{ paths: ['docs'], rules: {}, extra: true }] })
    ).toThrow('config.overrides[0].extra: unknown key');
    expect(() => validateConfig({ overrides: [{ rules: { 'missing-title': 'off' } }] })).toThrow(
      'config.overrides[0].paths: expected an array of paths'
    );
    expect(() => validateConfig({ overrides: [{ paths: 'docs', rules: {} }] })).toThrow(
      'config.overrides[0].paths: expected an array of paths'
    );
    expect(() => validateConfig({ overrides: [{ paths: [], rules: {} }] })).toThrow(
      'config.overrides[0].paths: expected at least one path'
    );
    expect(() =>
      validateConfig({ overrides: [{ paths: ['  '], rules: { 'missing-title': 'off' } }] })
    ).toThrow('config.overrides[0].paths[0]: expected a non-empty path');
  });
  it('rejects invalid override paths', () => {
    const check = (path: string, message: string) =>
      expect(() =>
        validateConfig({ overrides: [{ paths: [path], rules: { 'missing-title': 'off' } }] })
      ).toThrow(message);
    check('docs/**', 'config.overrides[0].paths[0]: glob patterns are not supported');
    check('*.md', 'glob patterns are not supported');
    check('/etc/AGENTS.md', 'config.overrides[0].paths[0]: expected a relative path');
    check('C:\\docs', 'expected a relative path');
    check('../outside', 'expected a relative path without "." or ".." segments');
    check('docs/../AGENTS.md', 'expected a relative path without "." or ".." segments');
    check('.', 'expected a relative path without "." or ".." segments');
  });
  it('rejects invalid override rule maps', () => {
    expect(() => validateConfig({ overrides: [{ paths: ['docs'] }] })).toThrow(
      'config.overrides[0].rules: expected an object'
    );
    expect(() => validateConfig({ overrides: [{ paths: ['docs'], rules: [] }] })).toThrow(
      'config.overrides[0].rules: expected an object'
    );
    expect(() => validateConfig({ overrides: [{ paths: ['docs'], rules: {} }] })).toThrow(
      'config.overrides[0].rules: expected at least one rule'
    );
    expect(() =>
      validateConfig({ overrides: [{ paths: ['docs'], rules: { unknown: 'off' } }] })
    ).toThrow('config.overrides[0].rules.unknown: unknown rule id');
    expect(() =>
      validateConfig({ overrides: [{ paths: ['docs'], rules: { 'missing-title': 'loud' } }] })
    ).toThrow('config.overrides[0].rules.missing-title: expected "error", "warn" or "off"');
  });
});
