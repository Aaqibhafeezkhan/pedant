import { describe, expect, it } from 'vitest';
import { lintText } from '../helpers.js';

describe('excessive-length', () => {
  it('reports each failing input at the expected line', () => {
    const cases = [['# Large\n' + 'a'.repeat(16001), 1]];
    for (const [input, expectedLine] of cases)
      expect(lintText('excessive-length', input).map((finding) => finding.line)).toContain(
        expectedLine
      );
  });
  it('accepts each passing input', () => {
    const cases = ['# Small\nText', '# Small\n```text\n' + 'a'.repeat(16001) + '\n```'];
    for (const input of cases) expect(lintText('excessive-length', input)).toHaveLength(0);
  });
});
