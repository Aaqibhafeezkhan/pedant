import type { Rule } from '../types.js';
import { diagnostic, normalizeInstruction } from '../rule-utils.js';
export const meta = JSON.parse(
  '{"summary":"Find list items that pair an always instruction with a conflicting never instruction.","rationale":"Opposite absolute directions for the same action leave agents without a reliable decision.","badExample":"- Always run the formatter.\\n- Never run the formatter.","goodExample":"- Always run the formatter before committing.\\n- Never commit generated secrets.","defaultSeverity":"error"}'
) as Rule['meta'];
export const rule: Rule = {
  id: 'contradictory-always-never',
  meta,
  check(doc) {
    const output = [];
    const absolute = new Map<string, { kind: string; line: number }>();
    for (const item of doc.listItems) {
      if (doc.isInCodeBlock(item.line)) continue;
      const match = item.text.match(/^\s*(always|never)\s+(.+)$/i);
      if (!match) continue;
      const kind = match[1].toLowerCase();
      const subject = normalizeInstruction(match[2]);
      const previous = absolute.get(subject);
      if (previous && previous.kind !== kind)
        output.push(
          diagnostic(
            this.id,
            'error',
            `Conflicts with the ${previous.kind} instruction on line ${previous.line}.`,
            item.line
          )
        );
      else if (!previous) absolute.set(subject, { kind, line: item.line });
    }
    return output;
  }
};
