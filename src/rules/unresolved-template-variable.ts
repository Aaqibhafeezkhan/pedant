import type { Rule } from '../types.js';
import { findUnresolvedPlaceholders } from '../placeholders.js';
import { diagnostic } from '../rule-utils.js';

export const meta = JSON.parse(
  '{"summary":"Find unresolved template variables and authoring placeholders.","rationale":"Unresolved placeholders leave instructions incomplete or ambiguous for the agent reading them.","badExample":"Use account {{name}} and paste [INSERT endpoint].","goodExample":"Use account customer_name and paste the approved endpoint.","defaultSeverity":"error"}'
) as Rule['meta'];

export const rule: Rule = {
  id: 'unresolved-template-variable',
  meta,
  check(doc) {
    const output = [];
    for (const line of doc.lines) {
      if (doc.isInCodeBlock(line.number)) continue;
      for (const match of findUnresolvedPlaceholders(line.text))
        output.push(
          diagnostic(
            this.id,
            'error',
            'Unresolved template variable or placeholder.',
            line.number,
            (match.index ?? 0) + 1,
            'Replace the placeholder with a concrete value.'
          )
        );
    }
    return output;
  }
};
