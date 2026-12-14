import type { CodeBlockRange, DocumentModel, Heading, Line, ListItem } from './types.js';

export function parseDocument(raw: string, filePath?: string): DocumentModel {
  const sourceLines = raw.replace(/\r\n?/g, '\n').split('\n');
  const lines: Line[] = sourceLines.map((text, index) => ({ number: index + 1, text }));
  const headings: Heading[] = [];
  const listItems: ListItem[] = [];
  const codeBlocks: CodeBlockRange[] = [];
  let fence: { marker: string; length: number; startLine: number } | undefined;

  for (const line of lines) {
    const fenceMatch = line.text.match(/^\s*(`{3,}|~{3,})/);
    if (fenceMatch) {
      const marker = fenceMatch[1][0];
      const length = fenceMatch[1].length;
      if (!fence) {
        fence = { marker, length, startLine: line.number };
      } else if (fence.marker === marker && length >= fence.length) {
        codeBlocks.push({ startLine: fence.startLine, endLine: line.number });
        fence = undefined;
      }
      continue;
    }
    if (fence) continue;
    const headingMatch = line.text.match(/^\s{0,3}(#{1,6})\s+(.+?)\s*#*\s*$/);
    if (headingMatch) {
      headings.push({
        level: headingMatch[1].length,
        text: headingMatch[2].trim(),
        line: line.number
      });
    }
    const listMatch = line.text.match(/^(\s*)(?:[-+*]|\d+[.)])\s+(.+?)\s*$/);
    if (listMatch) {
      listItems.push({
        text: listMatch[2],
        line: line.number,
        depth: Math.floor(listMatch[1].replace(/\t/g, '  ').length / 2)
      });
    }
  }
  if (fence) codeBlocks.push({ startLine: fence.startLine, endLine: lines.length });

  return {
    raw,
    lines,
    headings,
    listItems,
    codeBlocks,
    filePath,
    isInCodeBlock(line: number) {
      return codeBlocks.some((range) => line >= range.startLine && line <= range.endLine);
    }
  };
}
