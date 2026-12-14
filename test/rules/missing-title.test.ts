import { describe, expect, it } from 'vitest';
import { lintText } from '../helpers.js';

describe('missing-title', () => {
  it('reports each failing input at the expected line', () => {
    const cases = [['## Guide\nDetails', 1]];
    for (const [input, expectedLine] of cases)
      expect(lintText('missing-title', input).map((finding) => finding.line)).toContain(
        expectedLine
      );
  });
  it('accepts each passing input', () => {
    const cases = ['# Guide\nDetails'];
    for (const input of cases) expect(lintText('missing-title', input)).toHaveLength(0);
  });
});
