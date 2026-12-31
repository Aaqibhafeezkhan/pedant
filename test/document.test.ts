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
  it('parses MDX headings and lists around JSX without interpreting fenced examples', () => {
    const doc = parseDocument(
      [
        '<Layout>',
        '# MDX title',
        '<Callout type="note">',
        '- First item',
        '- Second item',
        '</Callout>',
        '```tsx',
        '# Not a heading',
        '- Not a list item',
        '<Widget />',
        '```',
        '</Layout>',
        '## Footer'
      ].join('\n')
    );
    expect(doc.headings).toEqual([
      { level: 1, text: 'MDX title', line: 2 },
      { level: 2, text: 'Footer', line: 13 }
    ]);
    expect(doc.listItems).toEqual([
      { text: 'First item', line: 4, depth: 0 },
      { text: 'Second item', line: 5, depth: 0 }
    ]);
    expect(doc.codeBlocks).toEqual([{ startLine: 7, endLine: 11 }]);
    expect(doc.isInCodeBlock(9)).toBe(true);
    expect(doc.isInCodeBlock(12)).toBe(false);
    expect(doc.lines).toHaveLength(13);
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
  it('leaves YAML frontmatter out of the structure and keeps source line numbers', () => {
    const doc = parseDocument(
      [
        '---',
        '# settings for the agent',
        'name: reviewer',
        'description: |',
        '  # Not a heading',
        '  ```',
        'tools:',
        '- read',
        '  - write',
        '---',
        '# Title',
        '- One',
        '```ts',
        '```'
      ].join('\n')
    );
    expect(doc.headings).toEqual([{ level: 1, text: 'Title', line: 11 }]);
    expect(doc.listItems).toEqual([{ text: 'One', line: 12, depth: 0 }]);
    expect(doc.codeBlocks).toEqual([{ startLine: 13, endLine: 14 }]);
    expect(doc.lines).toHaveLength(14);
  });
  it('accepts CRLF line endings and three dots as the end of frontmatter', () => {
    const doc = parseDocument('---\r\n# note\r\n"name": reviewer\r\n...\r\n# Title');
    expect(doc.headings).toEqual([{ level: 1, text: 'Title', line: 5 }]);
  });
  it.each([
    ['a thematic break and a blank line', '---\n\n# Title\n\nNote: read this.\n\n---\n'],
    ['a thematic break and no metadata', '---\n# Title\n- One\n---\n'],
    ['unclosed frontmatter', '---\nname: reviewer\n# Title\n'],
    ['a break that is not on the first line', '\n---\nname: reviewer\n# Title\n---\n']
  ])('reads a file with %s as Markdown', (_, raw) => {
    expect(parseDocument(raw).headings.map((heading) => heading.text)).toEqual(['Title']);
  });
});
