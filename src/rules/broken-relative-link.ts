import { existsSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import type { Rule } from '../types.js';
import { diagnostic } from '../rule-utils.js';
export const meta = JSON.parse(
  '{"summary":"Find Markdown links to relative paths that do not exist.","rationale":"Broken local links prevent readers from following related instructions and examples.","badExample":"[Deployment guide](docs/deploymnt.md)","goodExample":"[Deployment guide](docs/deployment.md)","defaultSeverity":"error"}'
) as Rule['meta'];
export const rule: Rule = {
  id: 'broken-relative-link',
  meta,
  check(doc) {
    const output = [];
    const base = doc.filePath ? dirname(resolve(doc.filePath)) : process.cwd();
    for (const line of doc.lines) {
      if (doc.isInCodeBlock(line.number)) continue;
      const pattern = /!??\[[^\]]*\]\(([^\s)]+)(?:\s+[^)]*)?\)/g;
      for (const match of line.text.matchAll(pattern)) {
        const target = match[1];
        let decoded = target;
        try {
          decoded = decodeURIComponent(target);
        } catch {
          decoded = target;
        }
        const normalized = decoded.replaceAll('\\', '/');
        if (
          normalized.startsWith('#') ||
          normalized.startsWith('/') ||
          /^[a-z][a-z\d+.-]*:/i.test(normalized)
        )
          continue;
        const localPath = normalized.split(/[?#]/, 1)[0];
        if (!existsSync(resolve(base, localPath)))
          output.push(
            diagnostic(
              this.id,
              'error',
              `Relative link target "${target}" does not exist.`,
              line.number,
              (match.index ?? 0) + 1
            )
          );
      }
    }
    return output;
  }
};
