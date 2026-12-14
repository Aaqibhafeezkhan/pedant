import type { Rule } from '../types.js';
import { diagnostic } from '../rule-utils.js';
export const meta = JSON.parse(
  '{"summary":"Flag list instructions that rely on vague qualifier phrases.","rationale":"Vague qualifiers leave implementation choices undefined and produce inconsistent outcomes.","badExample":"- Add tests if possible and update docs as needed.","goodExample":"- Add unit tests for invalid input and update the CLI usage section.","defaultSeverity":"warn"}'
) as Rule['meta'];
export const rule: Rule = {
  id: 'vague-instruction',
  meta,
  check(doc, options) {
    const phrases = options.phrases ?? [
      'if possible',
      'as appropriate',
      'try to',
      'etc.',
      'and so on',
      'as needed'
    ];
    const output = [];
    for (const item of doc.listItems) {
      if (doc.isInCodeBlock(item.line)) continue;
      const lower = item.text.toLowerCase();
      const phrase = phrases.find(
        (candidate) => candidate.length > 0 && lower.includes(candidate.toLowerCase())
      );
      if (phrase)
        output.push(
          diagnostic(
            this.id,
            'warn',
            `Instruction contains vague phrase "${phrase}".`,
            item.line,
            Math.max(1, lower.indexOf(phrase.toLowerCase()) + 1),
            'Replace the qualifier with a measurable condition.'
          )
        );
    }
    return output;
  }
};
