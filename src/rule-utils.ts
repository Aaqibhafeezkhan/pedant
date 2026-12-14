import type { Diagnostic, DocumentModel, Severity } from './types.js';

export function diagnostic(
  ruleId: string,
  severity: Exclude<Severity, 'off'>,
  message: string,
  line: number,
  column = 1,
  suggestion?: string
): Diagnostic {
  return { ruleId, severity, message, line, column, ...(suggestion ? { suggestion } : {}) };
}

export function normalizeInstruction(value: string): string {
  return value
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .replace(/[\p{P}\p{S}]/gu, '')
    .trim();
}

export function visibleLines(doc: DocumentModel) {
  return doc.lines.filter((line) => !doc.isInCodeBlock(line.number));
}
