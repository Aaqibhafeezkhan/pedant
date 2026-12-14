import { describe, expect, it } from 'vitest';
import { lintText } from '../helpers.js';

describe('duplicate-instruction', () => {
  it('reports each failing input at the expected line', () => {
    const cases = [['# Steps\n- Save the file.\n- Save the file!', 3]];
    for (const [input, expectedLine] of cases)
      expect(lintText('duplicate-instruction', input).map((finding) => finding.line)).toContain(
        expectedLine
      );
  });
  it('accepts each passing input', () => {
    const cases = ['# Steps\n- Save the file.\n- Review the file.'];
    for (const input of cases) expect(lintText('duplicate-instruction', input)).toHaveLength(0);
  });
});
