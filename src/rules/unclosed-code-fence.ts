import type { Rule } from '../types.js';
import { diagnostic } from '../rule-utils.js';

const OPEN_FENCE_RE = /^\s*(`{3,}|~{3,})/;
const CLOSE_FENCE_RE = /^\s*(`{3,}|~{3,})\s*$/;

export const meta = JSON.parse(
  '{"summary":"Detect Markdown code fences that reach end of file without a closing delimiter.","rationale":"An unclosed code fence causes the rest of the instruction document to render as code.","badExample":"```bash\\nnpm test","goodExample":"```bash\\nnpm test\\n```","defaultSeverity":"warn"}'
) as Rule['meta'];

export const rule: Rule = {
  id: 'unclosed-code-fence',
  meta,
  check(doc) {
    const output = [];
    for (const block of doc.codeBlocks) {
      if (block.endLine < doc.lines.length) continue;

      const openMatch = doc.lines[block.startLine - 1]?.text.match(OPEN_FENCE_RE);
      if (!openMatch) continue;

      if (block.startLine < block.endLine) {
        const closeMatch = doc.lines[block.endLine - 1]?.text.match(CLOSE_FENCE_RE);
        if (
          closeMatch &&
          closeMatch[1][0] === openMatch[1][0] &&
          closeMatch[1].length >= openMatch[1].length
        ) {
          continue;
        }
      }

      output.push(
        diagnostic(
          this.id,
          'warn',
          'Code fence is never closed before the end of the document.',
          block.startLine
        )
      );
    }
    return output;
  }
};
