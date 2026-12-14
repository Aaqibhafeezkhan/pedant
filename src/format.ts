import type { FileResult } from './types.js';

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
  return JSON.stringify(results, null, 2);
}
