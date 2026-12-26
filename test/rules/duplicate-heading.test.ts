import { describe, expect, it } from 'vitest';
import { lintText } from '../helpers.js';

describe('duplicate-heading', () => {
  it('normalizes heading case, punctuation and whitespace', () => {
    const input = [
      '# Guide',
      '## Deployment',
      '### deployment!',
      '####  Rollback   plan '
    ].join('\n');
    const findings = lintText('duplicate-heading', input);
    expect(findings.map((finding) => finding.line)).toEqual([3]);
    expect(findings[0].message).toContain('line 2');
  });

  it('ignores headings inside fenced code blocks', () => {
    const input = '# Guide\n## Deployment\n```md\n### deployment!\n```';
    expect(lintText('duplicate-heading', input)).toHaveLength(0);
  });

  it('accepts distinct headings and a single heading', () => {
    expect(lintText('duplicate-heading', '# Guide\n## Setup\n## Deployment')).toHaveLength(0);
  });
});
