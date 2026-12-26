import { describe, expect, it } from 'vitest';
import { lintText } from '../helpers.js';

describe('no-polite-filler', () => {
  it('reports the polite opener at its exact source line and column', () => {
    const cases: Array<[string, number, number]> = [
      ['# Steps\n- Please restart the service.', 2, 3],
      ['# Steps\n- kindly review the diff.', 2, 3],
      ['# Steps\n  - Please restart the service.', 2, 5],
      ['# Steps\n1. KINDLY review the diff.', 2, 4]
    ];
    for (const [input, expectedLine, expectedColumn] of cases) {
      expect(
        lintText('no-polite-filler', input).map((finding) => [finding.line, finding.column])
      ).toContainEqual([expectedLine, expectedColumn]);
    }
  });

  it('does not report polite words later in a list item', () => {
    const cases: string[] = [
      '# Steps\n- Review the diff, please.',
      '# Steps\n- Ask kindly when clarification is needed.'
    ];
    for (const input of cases) expect(lintText('no-polite-filler', input)).toHaveLength(0);
  });

  it('ignores matching list text inside fenced code blocks', () => {
    const input = '# Example\n```md\n- Please restart the service.\n- kindly review the diff.\n```';
    expect(lintText('no-polite-filler', input)).toHaveLength(0);
  });
});
