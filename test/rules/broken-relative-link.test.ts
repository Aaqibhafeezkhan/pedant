import { describe, expect, it } from 'vitest';
import { lintText } from '../helpers.js';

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
});
