import type { Rule } from '../types.js';
import { diagnostic } from '../rule-utils.js';
export const meta = JSON.parse(
  '{"summary":"Warn when a document exceeds the estimated token budget.","rationale":"Very long instruction files consume context and can hide the most important guidance.","badExample":"A document with more than 4,000 estimated tokens.","goodExample":"A focused document within the configured token budget.","defaultSeverity":"warn"}'
) as Rule['meta'];
export const rule: Rule = {
  id: 'excessive-length',
  meta,
  check(doc, options) {
    const maxTokens = options.maxTokens ?? 4000;
    const visibleText = doc.lines
      .filter((line) => !doc.isInCodeBlock(line.number))
      .map((line) => line.text)
      .join('\n');
    const estimatedTokens = Math.ceil(visibleText.length / 4);
    return estimatedTokens > maxTokens
      ? [
          diagnostic(
            this.id,
            'warn',
            `Document is approximately ${estimatedTokens} tokens; limit is ${maxTokens}.`,
            1,
            1,
            'Split the document or raise maxTokens for this rule.'
          )
        ]
      : [];
  }
};
