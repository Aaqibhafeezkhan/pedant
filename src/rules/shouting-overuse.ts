import type { Rule } from '../types.js';
import { diagnostic } from '../rule-utils.js';
export const meta = JSON.parse(
  '{"summary":"Limit overuse of fully capitalized words.","rationale":"Repeated uppercase emphasis makes important warnings less distinguishable.","badExample":"ALWAYS NEVER MUST SHOULD WILL DO NOT CHECK THIS NOW.","goodExample":"Use uppercase only for a small number of essential warnings.","defaultSeverity":"warn"}'
) as Rule['meta'];
export const rule: Rule = {
  id: 'shouting-overuse',
  meta,
  check(doc, options) {
    const maximum = options.maxShouting ?? 8;
    const matches = [];
    for (const line of doc.lines) {
      if (doc.isInCodeBlock(line.number)) continue;
      for (const match of line.text.matchAll(/\b[A-Z]{4,}\b/g))
        matches.push({ line: line.number, column: (match.index ?? 0) + 1 });
    }
    return matches.length > maximum
      ? [
          diagnostic(
            this.id,
            'warn',
            `Document uses ${matches.length} uppercase words; limit is ${maximum}.`,
            matches[maximum].line,
            matches[maximum].column
          )
        ]
      : [];
  }
};
