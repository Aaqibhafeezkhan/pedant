import type { FileResult } from './types.js';

const RULE_DOC_BASE_URL = 'https://github.com/Aaqibhafeezkhan/pedant/blob/main/docs/rules';

export function ruleDocUrl(ruleId: string): string {
  return `${RULE_DOC_BASE_URL}/${encodeURIComponent(ruleId)}.md`;
}

export function formatText(results: FileResult[]): string {
  const lines: string[] = [];
  let errors = 0;
  let warnings = 0;
  for (const file of results) {
    for (const finding of file.diagnostics) {
      lines.push(
        `${file.path}:${finding.line}:${finding.column} ${finding.severity} ${finding.ruleId} ${finding.message}`
      );
      if (finding.severity === 'error') errors += 1;
      else warnings += 1;
    }
  }
  lines.push(`${errors} error(s), ${warnings} warning(s)`);
  return lines.join('\n');
}

export function formatJson(results: FileResult[]): string {
  const enriched = results.map((file) => ({
    ...file,
    diagnostics: file.diagnostics.map((finding) => ({
      ...finding,
      docUrl: finding.docUrl ?? ruleDocUrl(finding.ruleId)
    }))
  }));
  return JSON.stringify(enriched, null, 2);
}
