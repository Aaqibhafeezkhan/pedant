import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { formatJson, formatText, ruleDocUrl } from '../src/format.js';
import { rules } from '../src/rules/index.js';

describe('formatters', () => {
  const results = [
    {
      path: 'AGENTS.md',
      diagnostics: [
        {
          ruleId: 'missing-title',
          severity: 'warn' as const,
          message: 'Add a title.',
          line: 1,
          column: 1
        },
        {
          ruleId: 'hardcoded-secret',
          severity: 'error' as const,
          message: 'Value hidden.',
          line: 2,
          column: 3
        }
      ]
    }
  ];
  it('prints stable text findings and a count summary', () =>
    expect(formatText(results)).toBe(
      'AGENTS.md:1:1 warn missing-title Add a title.\nAGENTS.md:2:3 error hardcoded-secret Value hidden.\n1 error(s), 1 warning(s)'
    ));
  it('prints a JSON array of file results with docUrl for each diagnostic', () => {
    const parsed = JSON.parse(formatJson(results));
    expect(parsed).toEqual([
      {
        path: 'AGENTS.md',
        diagnostics: [
          { ...results[0].diagnostics[0], docUrl: ruleDocUrl('missing-title') },
          { ...results[0].diagnostics[1], docUrl: ruleDocUrl('hardcoded-secret') }
        ]
      }
    ]);
  });
  it('resolves a local rule doc file for every registered rule and escapes special IDs', () => {
    for (const rule of rules) {
      expect(existsSync(resolve('docs/rules', `${rule.id}.md`)), rule.id).toBe(true);
      expect(ruleDocUrl(rule.id)).toContain(`/${rule.id}.md`);
    }
    expect(ruleDocUrl('custom/rule?a=1')).toContain('/custom%2Frule%3Fa%3D1.md');
  });
});
