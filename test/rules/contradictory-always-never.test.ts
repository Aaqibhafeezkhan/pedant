import { describe, expect, it } from 'vitest';
import { lintText } from '../helpers.js';

describe('contradictory-always-never', () => {
  it('reports each failing input at the expected line', () => {
    const cases = [['# Rules\n- Always run tests.\n- Never run tests.', 3]];
    for (const [input, expectedLine] of cases)
      expect(
        lintText('contradictory-always-never', input).map((finding) => finding.line)
      ).toContain(expectedLine);
  });
  it('does not treat repeated same-direction instructions as contradictions', () => {
    const input = '# Rules\n- Always run tests.\n- Always run tests!';
    expect(lintText('contradictory-always-never', input)).toHaveLength(0);
  });
  it('accepts each passing input', () => {
    const cases = ['# Rules\n- Always run tests.\n- Never commit secrets.'];
    for (const input of cases)
      expect(lintText('contradictory-always-never', input)).toHaveLength(0);
  });
});
