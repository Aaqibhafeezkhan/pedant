import type { CodeBlockRange, DocumentModel, Heading, Line, ListItem } from './types.js';

const OPEN_FENCE_RE = /^\s*(`{3,}|~{3,})/;
const CLOSE_FENCE_RE = /^\s*(`{3,}|~{3,})\s*$/;
const FRONTMATTER_OPEN_RE = /^---\s*$/;
const FRONTMATTER_CLOSE_RE = /^(?:---|\.\.\.)\s*$/;
const FRONTMATTER_KEY_RE = /^(?:"[^"]+"|'[^']+'|[A-Za-z_][\w .-]*?)\s*:(?:\s|$)/;

function frontmatterLength(lines: string[]): number {
  if (!FRONTMATTER_OPEN_RE.test(lines[0]) || !lines[1]?.trim()) return 0;
  const end = lines.findIndex((line, index) => index > 0 && FRONTMATTER_CLOSE_RE.test(line));
  if (end === -1) return 0;
  return lines.slice(1, end).some((line) => FRONTMATTER_KEY_RE.test(line)) ? end + 1 : 0;
}

export function parseDocument(raw: string, filePath?: string): DocumentModel {
  const sourceLines = raw.replace(/\r\n?/g, '\n').split('\n');
  const lines: Line[] = sourceLines.map((text, index) => ({ number: index + 1, text }));
  const headings: Heading[] = [];
  const listItems: ListItem[] = [];
  const codeBlocks: CodeBlockRange[] = [];
  let fence: { marker: string; length: number; startLine: number } | undefined;

  for (const line of lines.slice(frontmatterLength(sourceLines))) {
    if (!fence) {
      const openMatch = line.text.match(OPEN_FENCE_RE);
      if (openMatch) {
        fence = { marker: openMatch[1][0], length: openMatch[1].length, startLine: line.number };
        continue;
      }
    } else {
      const closeMatch = line.text.match(CLOSE_FENCE_RE);
      if (closeMatch && closeMatch[1][0] === fence.marker && closeMatch[1].length >= fence.length) {
        codeBlocks.push({ startLine: fence.startLine, endLine: line.number });
        fence = undefined;
      }
      continue;
    }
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
