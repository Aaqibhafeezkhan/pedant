import { describe, expect, it } from 'vitest';
import { lintText } from '../helpers.js';

describe('vague-instruction', () => {
  it('reports each failing input at the expected line', () => {
    const cases = [['# Steps\n- Update docs if possible.', 2]];
    for (const [input, expectedLine] of cases)
      expect(lintText('vague-instruction', input).map((finding) => finding.line)).toContain(
        expectedLine
      );
  });
  it('accepts a list item when the configured phrase list is empty', () => {
    expect(
      lintText('vague-instruction', '# Steps\n- Update docs if possible.', { phrases: [''] })
    ).toHaveLength(0);
  });
  it('accepts each passing input', () => {
    const cases = ['# Steps\n- Update the installation section.'];
    for (const input of cases) expect(lintText('vague-instruction', input)).toHaveLength(0);
  });
});
