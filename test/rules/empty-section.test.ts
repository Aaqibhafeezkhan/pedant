import { describe, expect, it } from 'vitest';
import { lintText } from '../helpers.js';

describe('empty-section', () => {
  it('reports each failing input at the expected line', () => {
    const cases = [['# Guide\n## Empty\n## Filled\nText', 2]];
    for (const [input, expectedLine] of cases)
      expect(lintText('empty-section', input).map((finding) => finding.line)).toContain(
        expectedLine
      );
  });
  it('ignores fenced content when deciding whether a section is empty', () => {
    const input = '# Guide\n## Empty\n```text\nexample\n```\n## Next\nText';
    expect(lintText('empty-section', input).map((finding) => finding.line)).toContain(2);
  });
  it('accepts each passing input', () => {
    const cases = ['# Guide\nText\n## Filled\nMore text'];
    for (const input of cases) expect(lintText('empty-section', input)).toHaveLength(0);
  });
});
