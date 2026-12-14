import { describe, expect, it } from 'vitest';
import { lintText } from '../helpers.js';

describe('leftover-todo', () => {
  it('reports each failing input at the expected line', () => {
    const cases = [['# Guide\n' + 'TO' + 'DO: update this.', 2]];
    for (const [input, expectedLine] of cases)
      expect(lintText('leftover-todo', input).map((finding) => finding.line)).toContain(
        expectedLine
      );
  });
  it('accepts each passing input', () => {
    const cases = ['# Guide\nComplete the update.'];
    for (const input of cases) expect(lintText('leftover-todo', input)).toHaveLength(0);
  });
});
