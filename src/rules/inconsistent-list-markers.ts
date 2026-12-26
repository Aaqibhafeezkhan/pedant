import type { Rule } from '../types.js';
import { diagnostic } from '../rule-utils.js';

export const meta = JSON.parse(
  '{"summary":"Detect unordered lists that change marker within one contiguous sequence.","rationale":"Mixing hyphens, asterisks and plus signs in the same list makes its formatting inconsistent.","badExample":"- Install dependencies\\n* Run the tests","goodExample":"- Install dependencies\\n- Run the tests","defaultSeverity":"warn"}'
) as Rule['meta'];

export const rule: Rule = {
  id: 'inconsistent-list-markers',
  meta,
  check(doc) {
    const output = [];
    let active:
      | { depth: number; marker: string; line: number; reported: boolean }
      | undefined;
    for (const item of doc.listItems) {
      const sourceLine = doc.lines[item.line - 1]?.text ?? '';
      const unordered = sourceLine.match(/^\s*([-+*])\s+/);
      if (!unordered) {
        active = undefined;
        continue;
      }
      const marker = unordered[1];
      const contiguous =
        active && item.line === active.line + 1 && item.depth === active.depth;
      if (!contiguous) {
        active = { depth: item.depth, marker, line: item.line, reported: false };
        continue;
      }
      if (marker !== active.marker && !active.reported) {
        output.push(
          diagnostic(
            this.id,
            'warn',
            `Unordered list marker changes from "${active.marker}" to "${marker}" within the same list.`,
            item.line,
            sourceLine.search(/\S/) + 1,
            'Use the same unordered-list marker throughout this contiguous list.'
          )
        );
        active.reported = true;
      }
      active.line = item.line;
    }
    return output;
  }
};
