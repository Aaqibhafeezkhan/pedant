import type { FileResult, Severity } from './types.js';
import { ruleDocUrl } from './format.js';
import { rules } from './rules/index.js';

export function formatSarif(results: FileResult[]): string {
  const descriptors = rules.map((rule) => ({
    id: rule.id,
    shortDescription: { text: rule.meta.summary },
    fullDescription: { text: rule.meta.rationale },
    helpUri: ruleDocUrl(rule.id),
    defaultConfiguration: {
      level:
        rule.meta.defaultSeverity === 'error'
          ? 'error'
          : rule.meta.defaultSeverity === 'warn'
            ? 'warning'
            : 'none'
    }
  }));
  const level = (severity: Exclude<Severity, 'off'>) =>
    severity === 'error' ? 'error' : 'warning';
  const resultsForRun = results.flatMap((file) =>
    file.diagnostics.map((finding) => {
      const ruleIndex = descriptors.findIndex((rule) => rule.id === finding.ruleId);
      const uri = file.path
        .replaceAll('\\', '/')
        .split('/')
        .map((segment) => encodeURIComponent(segment))
        .join('/');
      return {
        ruleId: finding.ruleId,
        ...(ruleIndex >= 0 ? { ruleIndex } : {}),
        level: level(finding.severity),
        message: { text: finding.message },
        ...(finding.suggestion ? { properties: { suggestion: finding.suggestion } } : {}),
        locations: [
          {
            physicalLocation: {
              artifactLocation: { uri },
              region: { startLine: finding.line, startColumn: finding.column }
            }
          }
        ]
      };
    })
  );
  return JSON.stringify(
    {
      $schema: 'https://json.schemastore.org/sarif-2.1.0.json',
      version: '2.1.0',
      runs: [
        {
          tool: {
            driver: {
              name: 'Pedant',
              semanticVersion: '0.1.0',
              informationUri: 'https://github.com/Aaqibhafeezkhan/pedant',
              rules: descriptors
            }
          },
          results: resultsForRun
        }
      ]
    },
    null,
    2
  );
}
