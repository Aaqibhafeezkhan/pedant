import { describe, expect, it } from 'vitest';
import { lintText } from '../helpers.js';

describe('inconsistent-list-markers', () => {
  it('reports only the first unordered item that changes marker in a sequence', () => {
    const cases: Array<[string, number[]]> = [
      ['- Install dependencies\n* Run tests', [2]],
      ['+ First step\n- Second step\n+ Third step', [2]]
    ];
    for (const [input, lines] of cases) {
      expect(
        lintText('inconsistent-list-markers', input).map((finding) => finding.line)
      ).toEqual(lines);
    }
  });

  it('accepts consistent markers and starts a new sequence after a break', () => {
    const cases = [
      '- First\n- Second',
      '- First\n\n* Separate list',
      '- First\nA paragraph\n* Separate list',
      '- Parent\n  * Nested item\n- Next parent item',
      '- First\n1. Ordered item\n* New unordered list'
    ];
    for (const input of cases) {
      expect(lintText('inconsistent-list-markers', input)).toHaveLength(0);
    }
  });
});
