import { describe, expect, it } from 'vitest';
import { formatJson, formatText } from '../src/format.js';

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
  it('prints a JSON array of file results', () =>
    expect(JSON.parse(formatJson(results))).toEqual(results));
});
