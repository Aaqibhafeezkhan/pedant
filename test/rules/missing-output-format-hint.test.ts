import { describe, expect, it } from 'vitest';
import { lintText } from '../helpers.js';

describe('missing-output-format-hint', () => {
  it('reports structured-output requests without a named format', () => {
    const cases: Array<[string, number]> = [
      ['- Return structured output.', 1],
      ['- Return machine-readable output for this request.', 1],
      ['- Serialize the result for the caller.', 1]
    ];
    for (const [input, line] of cases) {
      const lines = lintText('missing-output-format-hint', input).map(
        (finding) => finding.line
      );
      expect(lines).toContain(line);
    }
  });

  it('accepts explicit formats anywhere in the same list item', () => {
    const cases = [
      '- Return structured output as JSON.',
      '- Return machine-readable output in YAML.',
      '- Serialize the result using JSON Schema.',
      '- Return structured output as CSV or XML.'
    ];
    for (const input of cases) {
      expect(lintText('missing-output-format-hint', input)).toHaveLength(0);
    }
  });

  it('does not flag ordinary prose requests or fenced examples', () => {
    const cases = [
      '- Explain the result in ordinary prose.',
      '- Return the result as readable text.',
      '```md\n- Return structured output.\n```'
    ];
    for (const input of cases) {
      expect(lintText('missing-output-format-hint', input)).toHaveLength(0);
    }
  });
});
