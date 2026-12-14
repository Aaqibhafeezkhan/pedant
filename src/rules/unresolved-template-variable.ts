import type { Rule } from '../types.js';
import { diagnostic } from '../rule-utils.js';
export const meta = JSON.parse(
  '{"summary":"Find unresolved template variables and authoring placeholders.","rationale":"Unresolved placeholders leave instructions incomplete or ambiguous for the agent reading them.","badExample":"Use account {{name}} and paste [INSERT endpoint].","goodExample":"Use account customer_name and paste the approved endpoint.","defaultSeverity":"error"}'
) as Rule['meta'];
export const rule: Rule = {
  id: 'unresolved-template-variable',
  meta,
  check(doc) {
    const output = [];
    const pattern =
      /\{\{\s*[\w.-]+\s*\}\}|\$\{\s*[\w.-]+\s*\}|<[A-Z][A-Z0-9_ -]*>|\[INSERT[^\]]*\]/g;
    for (const line of doc.lines) {
      if (doc.isInCodeBlock(line.number)) continue;
      for (const match of line.text.matchAll(pattern))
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
