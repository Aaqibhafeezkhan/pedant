import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { validateConfig } from '../src/config.js';
import { matchesPathPattern } from '../src/files.js';
import { lintText, resolveSeverities } from '../src/lint.js';

describe('matchesPathPattern', () => {
  it('matches a file path exactly or anything inside a directory', () => {
    expect(matchesPathPattern('docs/AGENTS.md', 'docs/AGENTS.md')).toBe(true);
    expect(matchesPathPattern('docs/AGENTS.md', 'docs/CLAUDE.md')).toBe(false);
    expect(matchesPathPattern('docs', 'docs/AGENTS.md')).toBe(true);
    expect(matchesPathPattern('docs', 'docs/api/AGENTS.md')).toBe(true);
    expect(matchesPathPattern('docs', 'docs')).toBe(true);
  });
  it('does not match sibling names that only share a prefix', () => {
    expect(matchesPathPattern('docs', 'docs-extra/AGENTS.md')).toBe(false);
    expect(matchesPathPattern('docs/AGENTS.md', 'docs/AGENTS.md.bak')).toBe(false);
    expect(matchesPathPattern('docs/api', 'docs/AGENTS.md')).toBe(false);
  });
  it('normalizes separators and leading dot segments in the file path', () => {
    expect(matchesPathPattern('docs/api', 'docs\\api\\AGENTS.md')).toBe(true);
    expect(matchesPathPattern('docs', './docs/AGENTS.md')).toBe(true);
  });
});

describe('resolveSeverities', () => {
  const config = validateConfig({
    rules: { 'missing-title': 'warn', 'vague-instruction': 'off' },
    overrides: [
      { paths: ['docs'], rules: { 'missing-title': 'off', 'leftover-todo': 'error' } },
      { paths: ['docs/AGENTS.md'], rules: { 'vague-instruction': 'warn' } },
      { paths: ['docs/api'], rules: { 'leftover-todo': 'off', 'missing-title': 'error' } }
    ]
  });

  it('keeps global rules for files without a matching override', () => {
    expect(resolveSeverities(config, 'README.md')).toEqual({
      'missing-title': 'warn',
      'vague-instruction': 'off'
    });
    expect(resolveSeverities(config, 'docs-extra/AGENTS.md')).toEqual({
      'missing-title': 'warn',
      'vague-instruction': 'off'
    });
  });
  it('merges every matching override in array order', () => {
    expect(resolveSeverities(config, 'docs/guides/AGENTS.md')).toEqual({
      'missing-title': 'off',
      'vague-instruction': 'off',
      'leftover-todo': 'error'
    });
    expect(resolveSeverities(config, 'docs/AGENTS.md')).toEqual({
      'missing-title': 'off',
      'vague-instruction': 'warn',
      'leftover-todo': 'error'
    });
    expect(resolveSeverities(config, 'docs/api/AGENTS.md')).toEqual({
      'missing-title': 'error',
      'vague-instruction': 'off',
      'leftover-todo': 'off'
    });
  });
  it('resolves relative and absolute file paths to the same severities', () => {
    expect(resolveSeverities(config, resolve('docs', 'api', 'AGENTS.md'))).toEqual(
      resolveSeverities(config, 'docs/api/AGENTS.md')
    );
    expect(resolveSeverities(config, resolve('docs', 'AGENTS.md'))).toEqual(
      resolveSeverities(config, 'docs/AGENTS.md')
    );
  });
  it('keeps global rules for files outside the root', () => {
    expect(resolveSeverities(config, '../outside/AGENTS.md')).toEqual({
      'missing-title': 'warn',
      'vague-instruction': 'off'
    });
  });
  it('lets a later override restore a rule an earlier override disabled', () => {
    const layered = validateConfig({
      rules: { 'missing-title': 'warn' },
      overrides: [
        { paths: ['prompts'], rules: { 'missing-title': 'off' } },
        { paths: ['prompts/review.prompt.md'], rules: { 'missing-title': 'error' } }
      ]
    });
    expect(resolveSeverities(layered, 'prompts/draft.prompt.md')['missing-title']).toBe('off');
    expect(resolveSeverities(layered, 'prompts/review.prompt.md')['missing-title']).toBe('error');
  });
  it('accepts overrides without a global rules map', () => {
    const onlyOverrides = validateConfig({
      overrides: [{ paths: ['docs'], rules: { 'missing-title': 'error' } }]
    });
    expect(resolveSeverities(onlyOverrides, 'docs/AGENTS.md')).toEqual({
      'missing-title': 'error'
    });
    expect(resolveSeverities(onlyOverrides, 'AGENTS.md')).toEqual({});
  });
  it('applies resolved severities when linting a file', () => {
    const text = 'TO' + 'DO';
    const docs = resolveSeverities(config, 'docs/AGENTS.md');
    const root = resolveSeverities(config, 'AGENTS.md');
    expect(
      lintText(text, { severities: docs }).some((item) => item.ruleId === 'missing-title')
    ).toBe(false);
    expect(
      lintText(text, { severities: docs }).some((item) => item.ruleId === 'leftover-todo')
    ).toBe(true);
    expect(
      lintText(text, { severities: docs }).find((item) => item.ruleId === 'leftover-todo')?.severity
    ).toBe('error');
    expect(
      lintText(text, { severities: root }).find((item) => item.ruleId === 'missing-title')?.severity
    ).toBe('warn');
  });
});
