import type { Rule } from '../types.js';
import { diagnostic } from '../rule-utils.js';
export const meta = JSON.parse(
  '{"summary":"Find headings with no content before the next peer or parent heading.","rationale":"Empty headings imply missing guidance and make document structure misleading.","badExample":"## Deployment\\n## Verification","goodExample":"## Deployment\\nDescribe the deployment steps here.\\n## Verification","defaultSeverity":"warn"}'
) as Rule['meta'];
export const rule: Rule = {
  id: 'empty-section',
  meta,
  check(doc) {
    const output = [];
    for (let index = 0; index < doc.headings.length; index += 1) {
      const heading = doc.headings[index];
      const next = doc.headings
        .slice(index + 1)
        .find((candidate) => candidate.level <= heading.level);
      const end = next ? next.line : doc.lines.length + 1;
      const content = doc.lines
        .slice(heading.line, end - 1)
        .some((line) => !doc.isInCodeBlock(line.number) && line.text.trim().length > 0);
      if (!content)
        output.push(
          diagnostic(this.id, 'warn', `Section "${heading.text}" has no content.`, heading.line)
        );
    }
    return output;
  }
};
