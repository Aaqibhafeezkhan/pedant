import type { Rule } from '../types.js';
import { diagnostic } from '../rule-utils.js';
export const meta = JSON.parse(
  '{"summary":"Detect heading hierarchy jumps greater than one level.","rationale":"Skipped heading levels make the document outline harder to navigate.","badExample":"# Setup\\n### Install","goodExample":"# Setup\\n## Install","defaultSeverity":"warn"}'
) as Rule['meta'];
export const rule: Rule = {
  id: 'heading-skip-level',
  meta,
  check(doc) {
    const output = [];
    for (let index = 1; index < doc.headings.length; index += 1) {
      const previous = doc.headings[index - 1];
      const current = doc.headings[index];
      if (current.level > previous.level + 1)
        output.push(
          diagnostic(
            this.id,
            'warn',
            `Heading level ${current.level} skips a level after line ${previous.line}.`,
            current.line
          )
        );
    }
    return output;
  }
};
