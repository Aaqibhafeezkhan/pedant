import { describe, expect, it } from 'vitest';
import { lintText } from '../helpers.js';

describe('shouting-overuse', () => {
  it('reports each failing input at the expected line', () => {
    const cases = [
      ['# Guide\nALWAYS NEVER CHECK THIS PLEASE READ CAREFULLY VERIFY REVIEW CONFIRM', 2]
    ];
    for (const [input, expectedLine] of cases)
      expect(lintText('shouting-overuse', input).map((finding) => finding.line)).toContain(
        expectedLine
      );
  });
  it('accepts each passing input', () => {
    const cases = ['# Guide\nRead this carefully.'];
    for (const input of cases) expect(lintText('shouting-overuse', input)).toHaveLength(0);
  });
});
