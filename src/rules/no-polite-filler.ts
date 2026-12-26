import type { Rule } from '../types.js';
import { diagnostic } from '../rule-utils.js';

export const meta = JSON.parse(
  '{"summary":"Detect list instructions that begin with polite filler words.","rationale":"Polite openers can obscure the action an instruction asks the reader to take.","badExample":"- Please restart the service.","goodExample":"- Restart the service.","defaultSeverity":"warn"}'
) as Rule['meta'];

export const rule: Rule = {
  id: 'no-polite-filler',
  meta,
  check(doc) {
    const output = [];
    for (const item of doc.listItems) {
      if (doc.isInCodeBlock(item.line)) continue;
      const match = item.text.match(/^\s*(please|kindly)\b/i);
      if (!match) continue;
      const lineText = doc.lines[item.line - 1]?.text ?? '';
      const itemStart = lineText.indexOf(item.text);
      const leadingWhitespace = match[0].search(/\S/);
      const column = Math.max(1, (itemStart < 0 ? 0 : itemStart) + leadingWhitespace + 1);
      output.push(
        diagnostic(
          this.id,
          'warn',
          'List instruction begins with polite filler "' + match[1] + '".',
          item.line,
          column,
          'Start with the requested action instead of a polite opener.'
        )
      );
    }
    return output;
  }
};
