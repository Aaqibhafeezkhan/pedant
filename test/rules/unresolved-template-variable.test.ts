import { describe, expect, it } from 'vitest';
import { lintText } from '../helpers.js';

describe('unresolved-template-variable', () => {
  it('reports each failing input at the expected line', () => {
    const cases = [
      ['# Prompt\nUse {{name}} here.', 2],
      ['# Prompt\nUse ${id}, <PLACEHOLDER>, and [INSERT host].', 2]
    ];
    for (const [input, expectedLine] of cases)
      expect(
        lintText('unresolved-template-variable', input).map((finding) => finding.line)
      ).toContain(expectedLine);
  });
  it('accepts each passing input', () => {
    const cases = ['# Prompt\nUse the account name.'];
    for (const input of cases)
      expect(lintText('unresolved-template-variable', input)).toHaveLength(0);
  });
});
