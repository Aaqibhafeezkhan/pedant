import { describe, expect, it } from 'vitest';
import { parseDocument } from '../src/document.js';

describe('parseDocument', () => {
  it('builds numbered lines, headings, list items and fence ranges', () => {
    const doc = parseDocument('# Title\n- One\n  - Two\n```ts\n# Hidden\n```\n## End');
    expect(doc.lines[0].number).toBe(1);
    expect(doc.headings.map((heading) => heading.text)).toEqual(['Title', 'End']);
    expect(doc.listItems.map((item) => item.depth)).toEqual([0, 1]);
    expect(doc.isInCodeBlock(5)).toBe(true);
    expect(doc.isInCodeBlock(7)).toBe(false);
    expect(doc.codeBlocks).toEqual([{ startLine: 4, endLine: 6 }]);
  });
  it('closes tilde fences and records an unclosed fence through end of file', () => {
    const doc = parseDocument('~~~\ninside\n~~~\n```\nopen');
    expect(doc.codeBlocks).toEqual([
      { startLine: 1, endLine: 3 },
      { startLine: 4, endLine: 5 }
    ]);
  });
  it('does not treat a fence marker followed by non-whitespace text as a closing fence', () => {
    const doc = parseDocument('```ts\n```not-a-closer\nstill inside');
    expect(doc.codeBlocks).toEqual([{ startLine: 1, endLine: 3 }]);
    expect(doc.isInCodeBlock(3)).toBe(true);
  });
});
