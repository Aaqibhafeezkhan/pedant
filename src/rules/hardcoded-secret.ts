import type { Rule } from '../types.js';
import { diagnostic } from '../rule-utils.js';
export const meta = JSON.parse(
  '{"summary":"Detect common credentials and private-key headers.","rationale":"Credentials committed to instruction files can be copied into logs, prompts, and public repositories.","badExample":"AKIAIOSFODNN7EXAMPLE","goodExample":"Use the approved secret manager reference instead of a credential value.","defaultSeverity":"error"}'
) as Rule['meta'];
export const rule: Rule = {
  id: 'hardcoded-secret',
  meta,
  check(doc) {
    const output = [];
    const patterns = [
      /AKIA[A-Z0-9]{16}/g,
      /ghp_[A-Za-z0-9]{36,}/g,
      /sk-[A-Za-z0-9]{20,}/g,
      /-----BEGIN (?:RSA |EC |DSA |OPENSSH |ENCRYPTED )?PRIVATE KEY-----/g
    ];
    for (const line of doc.lines) {
      for (const pattern of patterns) {
        for (const match of line.text.matchAll(pattern))
          output.push(
            diagnostic(
              this.id,
              'error',
              'Possible hardcoded secret detected; value hidden.',
              line.number,
              (match.index ?? 0) + 1,
              'Remove the value and rotate the credential if it was real.'
            )
          );
      }
    }
    return output;
  }
};
