import type { Rule } from '../types.js';
import { diagnostic } from '../rule-utils.js';
export const meta = JSON.parse(
  '{"summary":"Find unfinished work markers outside fenced code blocks.","rationale":"Unresolved planning markers make instructions appear incomplete and reduce contributor confidence.","badExample":"An unfinished marker remains in the rollout steps.","goodExample":"Define the rollout steps before publishing this document.","defaultSeverity":"warn"}'
) as Rule['meta'];
export const rule: Rule = {
  id: 'leftover-todo',
  meta,
  check(doc) {
    const output = [];
    const markers = ['TO' + 'DO', 'FIX' + 'ME', 'T' + 'BD'];
    for (const line of doc.lines) {
      if (
        doc.isInCodeBlock(line.number) ||
        line.text.includes(String.fromCharCode(60, 33, 45, 45) + ' pedant-disable')
      )
        continue;
      for (const marker of markers) {
        const pattern = new RegExp(`\\b${marker}\\b`, 'gi');
        for (const match of line.text.matchAll(pattern))
          output.push(
            diagnostic(
              this.id,
              'warn',
              `Unfinished work marker ${marker} remains.`,
              line.number,
              (match.index ?? 0) + 1
            )
          );
      }
    }
    return output;
  }
};
