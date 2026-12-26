import type { Rule } from '../types.js';
import { diagnostic, normalizeInstruction } from '../rule-utils.js';

export const meta = JSON.parse(
  '{"summary":"Detect headings that repeat earlier heading text.","rationale":"Repeated section names make long instruction documents harder to scan and can hide duplicated content.","badExample":"## Deployment\\n### deployment!","goodExample":"## Deployment\\n### Rollback","defaultSeverity":"warn"}'
) as Rule['meta'];

export const rule: Rule = {
  id: 'duplicate-heading',
  meta,
  check(doc) {
    const firstLineByHeading = new Map<string, number>();
    const output = [];
    for (const heading of doc.headings) {
      const normalized = normalizeInstruction(heading.text);
      if (!normalized) continue;
      const firstLine = firstLineByHeading.get(normalized);
      if (firstLine !== undefined) {
        output.push(
          diagnostic(
            this.id,
            'warn',
            `Heading duplicates the normalized text first used on line ${firstLine}.`,
            heading.line
          )
        );
      } else {
        firstLineByHeading.set(normalized, heading.line);
      }
    }
    return output;
  }
};
