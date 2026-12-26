import type { Rule } from '../types.js';
import { diagnostic } from '../rule-utils.js';

const outputRequest =
  /\b(?:structured\s+output|machine-readable\s+output|serialize\s+the\s+result)\b/i;
const formatHint = /\b(?:JSON\s+Schema|JSON|YAML|CSV|XML)\b/i;

export const meta = JSON.parse(
  '{"summary":"Detect requests for structured output that omit a concrete format.","rationale":"A structured-output request is ambiguous when the instruction does not name the representation the caller expects.","badExample":"- Return structured output.","goodExample":"- Return structured output as JSON.","defaultSeverity":"warn"}'
) as Rule['meta'];

export const rule: Rule = {
  id: 'missing-output-format-hint',
  meta,
  check(doc) {
    const output = [];
    for (const item of doc.listItems) {
      if (doc.isInCodeBlock(item.line)) continue;
      if (outputRequest.test(item.text) && !formatHint.test(item.text)) {
        output.push(
          diagnostic(
            this.id,
            'warn',
            'Structured output is requested without naming a format.',
            item.line,
            1,
            'Name the expected format, such as JSON, YAML, CSV, XML or JSON Schema.'
          )
        );
      }
    }
    return output;
  }
};
