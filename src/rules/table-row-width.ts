import type { Diagnostic, Line, Rule } from '../types.js';
import { diagnostic } from '../rule-utils.js';

export const meta = JSON.parse(
  '{"summary":"Detect pipe tables whose separator or body rows have a different cell count from the header.","rationale":"A pipe table with inconsistent row widths renders wrongly or breaks the table, so every row should have the same number of cells as its header.","badExample":"| Name | Value |\\n| --- |\\n| alpha | one |","goodExample":"| Name | Value |\\n| --- | --- |\\n| alpha | one |","defaultSeverity":"warn"}'
) as Rule['meta'];

const DELIMITER_CELL = /^:?-+:?$/;

function splitCells(text: string): { cells: string[]; hasPipe: boolean } {
  const trimmed = text.trim();
  const cells = [''];
  let hasPipe = false;
  let index = 0;
  while (index < trimmed.length) {
    const char = trimmed[index];
    if (char === '\\' && index + 1 < trimmed.length) {
      cells[cells.length - 1] += trimmed[index + 1];
      index += 2;
      continue;
    }
    if (char === '`') {
      let end = index;
      while (end < trimmed.length && trimmed[end] === '`') end++;
      const run = end - index;
      let close = end;
      let found = -1;
      while (close < trimmed.length) {
        if (trimmed[close] === '`') {
          let stop = close;
          while (stop < trimmed.length && trimmed[stop] === '`') stop++;
          if (stop - close === run) {
            found = stop;
            break;
          }
          close = stop;
        } else {
          close++;
        }
      }
      const next = found === -1 ? end : found;
      cells[cells.length - 1] += trimmed.slice(index, next);
      index = next;
      continue;
    }
    if (char === '|') {
      hasPipe = true;
      cells.push('');
      index++;
      continue;
    }
    cells[cells.length - 1] += char;
    index++;
  }
  if (trimmed.startsWith('|')) cells.shift();
  if (trimmed.endsWith('|') && cells.length > 0 && cells[cells.length - 1].trim() === '')
    cells.pop();
  return { cells: cells.map((cell) => cell.trim()), hasPipe };
}

function isDelimiterRow(text: string): boolean {
  const { cells, hasPipe } = splitCells(text);
  return hasPipe && cells.length > 0 && cells.every((cell) => DELIMITER_CELL.test(cell));
}

export const rule: Rule = {
  id: 'table-row-width',
  meta,
  check(doc) {
    const output: Diagnostic[] = [];
    const lines: Line[] = doc.lines;
    let index = 0;
    while (index < lines.length - 1) {
      const header = lines[index];
      const separator = lines[index + 1];
      const headerSplit = splitCells(header.text);
      if (
        doc.isInCodeBlock(header.number) ||
        doc.isInCodeBlock(separator.number) ||
        !headerSplit.hasPipe ||
        headerSplit.cells.length === 0 ||
        !isDelimiterRow(separator.text)
      ) {
        index++;
        continue;
      }
      const width = headerSplit.cells.length;
      const separatorCells = splitCells(separator.text).cells.length;
      let reported = false;
      if (separatorCells !== width) {
        output.push(
          diagnostic(
            this.id,
            'warn',
            `Table separator row has ${separatorCells} cells but the header has ${width}.`,
            separator.number,
            1,
            `Use ${width} cells in every row of this table.`
          )
        );
        reported = true;
      }
      let cursor = index + 2;
      while (cursor < lines.length) {
        const row = lines[cursor];
        if (doc.isInCodeBlock(row.number) || row.text.trim() === '') break;
        const split = splitCells(row.text);
        if (!split.hasPipe) break;
        if (!reported && split.cells.length !== width) {
          output.push(
            diagnostic(
              this.id,
              'warn',
              `Table row has ${split.cells.length} cells but the header has ${width}.`,
              row.number,
              1,
              `Use ${width} cells in every row of this table.`
            )
          );
          reported = true;
        }
        cursor++;
      }
      index = cursor;
    }
    return output;
  }
};
