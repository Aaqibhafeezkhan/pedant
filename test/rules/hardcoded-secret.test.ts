import { describe, expect, it } from 'vitest';
import { lintText } from '../helpers.js';

describe('hardcoded-secret', () => {
  it('reports each failing input at the expected line', () => {
    const cases = [
      ['# Credentials\nAKIA1234567890ABCDEF', 2],
      ['# Credentials\nghp_abcdefghijklmnopqrstuvwxyz0123456789ABCD', 2],
      ['# Credentials\nsk-abcdefghijklmnopqrstuvwxyz123456', 2],
      ['# Credentials\n-----BEGIN PRIVATE KEY-----', 2]
    ];
    for (const [input, expectedLine] of cases)
      expect(lintText('hardcoded-secret', input).map((finding) => finding.line)).toContain(
        expectedLine
      );
  });
  it('detects credentials inside fenced code blocks', () => {
    const input = '# Credentials\n```text\nAKIA1234567890ABCDEF\n```';
    expect(lintText('hardcoded-secret', input).map((finding) => finding.line)).toContain(3);
  });
  it('accepts each passing input', () => {
    const cases = ['# Credentials\nUse the secret manager.'];
    for (const input of cases) expect(lintText('hardcoded-secret', input)).toHaveLength(0);
  });
});
