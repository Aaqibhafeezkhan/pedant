import { describe, expect, it } from 'vitest';
import { lintText } from '../helpers.js';

describe('heading-skip-level', () => {
  it('reports each failing input at the expected line', () => {
    const cases = [['# Guide\n### Details', 2]];
    for (const [input, expectedLine] of cases)
      expect(lintText('heading-skip-level', input).map((finding) => finding.line)).toContain(
        expectedLine
      );
  });
  it('accepts each passing input', () => {
    const cases = ['# Guide\n## Details'];
    for (const input of cases) expect(lintText('heading-skip-level', input)).toHaveLength(0);
  });
});
