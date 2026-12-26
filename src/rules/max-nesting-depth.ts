import type { Rule } from '../types.js';
import { diagnostic } from '../rule-utils.js';

export const meta = JSON.parse(
  '{"summary":"Warn when a list item exceeds the configured nesting depth.","rationale":"Deeply nested instructions are harder to scan and can obscure which action belongs to which step.","badExample":"- Step\\n  - Detail\\n    - Subdetail\\n      - Excessive nesting","goodExample":"- Step\\n  - Detail\\n    - Subdetail","defaultSeverity":"warn"}'
) as Rule['meta'];

export const rule: Rule = {
  id: 'max-nesting-depth',
  meta,
  check(doc, options) {
    const configuredLimit = options.maxNestingDepth ?? 3;
    const limit =
      Number.isInteger(configuredLimit) && configuredLimit >= 0 ? configuredLimit : 3;
    return doc.listItems
      .filter((item) => item.depth > limit && !doc.isInCodeBlock(item.line))
      .map((item) =>
        diagnostic(
          this.id,
          'warn',
          `List item nesting depth ${item.depth} exceeds the configured limit of ${limit}.`,
          item.line,
          1,
          'Reduce the nesting depth or raise maxNestingDepth for this rule.'
        )
      );
  }
};
