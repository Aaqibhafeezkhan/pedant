import { describe, expect, it } from 'vitest';
import { lintText } from '../src/lint.js';

describe('lintText', () => {
  it('ignores ordinary rules in fenced code while still finding secrets', () => {
    const result = lintText(
      '# Text\n\x60\x60\x60\n{{name}}\nTO' +
        'DO\nALWAYS NEVER CHECK THIS PLEASE READ CAREFULLY VERIFY REVIEW CONFIRM\nAKIA1234567890ABCDEF\n\x60\x60\x60'
    );
    expect(result.map((finding) => finding.ruleId)).toContain('hardcoded-secret');
    expect(result.map((finding) => finding.ruleId)).not.toContain('unresolved-template-variable');
    expect(result.map((finding) => finding.ruleId)).not.toContain('leftover-todo');
    expect(result.map((finding) => finding.ruleId)).not.toContain('shouting-overuse');
  });
  it('supports persistent and next-line disable directives', () => {
    const result = lintText(
      '# Title\n<!-- pedant-disable vague-instruction -->\n- Update docs if possible.\n<!-- pedant-disable-next-line leftover-todo -->\nTO' +
        'DO\nTO' +
        'DO'
    );
    expect(result.filter((finding) => finding.ruleId === 'vague-instruction')).toHaveLength(0);
    expect(result.filter((finding) => finding.ruleId === 'leftover-todo')).toHaveLength(1);
  });
  it('keeps the first persistent disable directive active after repeated directives', () => {
    const result = lintText(
      '# Title\n<!-- pedant-disable vague-instruction -->\n- Update docs if possible.\n<!-- pedant-disable vague-instruction -->\n- Update guidance as needed.'
    );
    expect(result.filter((finding) => finding.ruleId === 'vague-instruction')).toHaveLength(0);
  });
  it('applies severity overrides and sorts findings by location', () => {
    const result = lintText('No title\nTO' + 'DO', { severities: { 'missing-title': 'error' } });
    expect(result[0].severity).toBe('error');
    expect(result[0].line).toBe(1);
    expect(result.some((finding) => finding.ruleId === 'missing-title')).toBe(true);
  });
  it('honors custom thresholds and phrases', () => {
    expect(
      lintText('# Guide\n' + 'a'.repeat(80), { maxTokens: 5 }).some(
        (item) => item.ruleId === 'excessive-length'
      )
    ).toBe(true);
    expect(
      lintText('# Guide\n- Follow loosely', { phrases: ['loosely'] }).some(
        (item) => item.ruleId === 'vague-instruction'
      )
    ).toBe(true);
    expect(
      lintText('# Guide\nALWAYS NEVER CHECK THIS PLEASE READ CAREFULLY VERIFY REVIEW CONFIRM', {
        maxShouting: 2
      }).some((item) => item.ruleId === 'shouting-overuse')
    ).toBe(true);
  });
});
