import { describe, expect, it } from 'vitest';
import { formatSarif } from '../src/sarif.js';

describe('formatSarif', () => {
  it('emits SARIF descriptors, severities and 1-based locations across files', () => {
    const output = JSON.parse(
      formatSarif([
        {
          path: 'docs/AGENTS file.md',
          diagnostics: [
            {
              ruleId: 'missing-title',
              severity: 'warn',
              message: 'Add a title.',
              line: 3,
              column: 2
            },
            {
              ruleId: 'hardcoded-secret',
              severity: 'error',
              message: 'Secret detected.',
              line: 7,
              column: 1
            }
          ]
        },
        {
          path: 'prompts/review.md',
          diagnostics: [
            {
              ruleId: 'vague-instruction',
              severity: 'warn',
              message: 'Be more specific.',
              line: 12,
              column: 4
            }
          ]
        }
      ])
    );
    expect(output.version).toBe('2.1.0');
    expect(output.$schema).toContain('sarif-2.1.0');
    expect(output.runs[0].tool.driver.name).toBe('Pedant');
    expect(output.runs[0].tool.driver.rules).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ id: 'missing-title' }),
        expect.objectContaining({ id: 'hardcoded-secret' })
      ])
    );
    expect(output.runs[0].results).toHaveLength(3);
    expect(output.runs[0].results).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          ruleId: 'missing-title',
          level: 'warning',
          message: { text: 'Add a title.' },
          locations: [
            {
              physicalLocation: {
                artifactLocation: { uri: 'docs/AGENTS%20file.md' },
                region: { startLine: 3, startColumn: 2 }
              }
            }
          ]
        }),
        expect.objectContaining({ ruleId: 'hardcoded-secret', level: 'error' }),
        expect.objectContaining({
          ruleId: 'vague-instruction',
          level: 'warning',
          locations: [
            {
              physicalLocation: {
                artifactLocation: { uri: 'prompts/review.md' },
                region: { startLine: 12, startColumn: 4 }
              }
            }
          ]
        })
      ])
    );
  });

  it('omits ruleIndex when a consumer supplies an unknown rule ID', () => {
    const output = JSON.parse(
      formatSarif([
        {
          path: 'AGENTS.md',
          diagnostics: [
            {
              ruleId: 'custom-rule',
              severity: 'warn',
              message: 'Custom finding.',
              line: 1,
              column: 1
            }
          ]
        }
      ])
    );
    expect(output.runs[0].results[0]).not.toHaveProperty('ruleIndex');
    expect(output.runs[0].results[0].ruleId).toBe('custom-rule');
  });

  it('emits an empty results array for clean input', () => {
    const output = JSON.parse(formatSarif([]));
    expect(output.runs[0].results).toEqual([]);
  });
});
