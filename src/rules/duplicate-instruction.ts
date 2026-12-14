import type { Rule } from '../types.js';
import { diagnostic, normalizeInstruction } from '../rule-utils.js';
export const meta = JSON.parse(
  '{"summary":"Detect repeated list instructions.","rationale":"Duplicate directions add noise and can make it harder to identify distinct requirements.","badExample":"- Save the report.\\n- Save the report!","goodExample":"- Save the report.\\n- Share the report with the reviewer.","defaultSeverity":"warn"}'
) as Rule['meta'];
export const rule: Rule = {
  id: 'duplicate-instruction',
  meta,
  check(doc) {
    const seen = new Map<string, number>();
    const output = [];
    for (const item of doc.listItems) {
      if (doc.isInCodeBlock(item.line)) continue;
      const normalized = normalizeInstruction(item.text);
      if (!normalized) continue;
      if (seen.has(normalized))
        output.push(
          diagnostic(
            this.id,
            'warn',
            `Duplicate instruction first listed on line ${seen.get(normalized)}.`,
            item.line
          )
        );
      else seen.set(normalized, item.line);
    }
    return output;
  }
};
