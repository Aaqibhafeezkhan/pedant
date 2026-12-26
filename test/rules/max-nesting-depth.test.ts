import { describe, expect, it } from 'vitest';
import { lintText } from '../helpers.js';

describe('max-nesting-depth', () => {
  it('accepts the default limit and reports every item beyond it', () => {
    const input = [
      '- Top',
      '  - One',
      '    - Two',
      '      - Three',
      '        - Four',
      '        - Another four'
    ].join('\n');
    const findings = lintText('max-nesting-depth', input);
    expect(findings.map((finding) => finding.line)).toEqual([5, 6]);
    expect(findings[0].message).toContain('depth 4');
    expect(findings[0].message).toContain('limit of 3');
  });

  it('uses a custom non-negative integer limit', () => {
    const input = '- Top\n  - One\n    - Two';
    const lines = lintText('max-nesting-depth', input, { maxNestingDepth: 1 }).map(
      (finding) => finding.line
    );
    expect(lines).toEqual([3]);
  });

  it('does not report list-looking content inside fenced code', () => {
    const input = '```md\n- Top\n  - One\n    - Two\n      - Three\n        - Four\n```';
    expect(lintText('max-nesting-depth', input)).toHaveLength(0);
  });
});
