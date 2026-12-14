import type { Rule } from '../types.js';
import { diagnostic } from '../rule-utils.js';
export const meta = JSON.parse(
  '{"summary":"Require a level-one document title.","rationale":"A clear title gives readers and tools a reliable document identity.","badExample":"## Deployment instructions","goodExample":"# Deployment instructions","defaultSeverity":"warn"}'
) as Rule['meta'];
export const rule: Rule = {
  id: 'missing-title',
  meta,
  check(doc) {
    return doc.headings.some((heading) => heading.level === 1)
      ? []
      : [
          diagnostic(
            this.id,
            'warn',
            'Document has no level-one heading.',
            1,
            1,
            'Add a single # title at the start of the document.'
          )
        ];
  }
};
