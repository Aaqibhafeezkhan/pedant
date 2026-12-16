import { describe, expect, it } from 'vitest';
import { lintText } from '../helpers.js';

describe('unclosed-code-fence', () => {
  it('reports unclosed fences at their opening line', () => {
    const failingCases: ReadonlyArray<readonly [string, number]> = [
      ['# Guide\n```ts\nconst a = 1;', 2],
      ['# Guide\n~~~\necho hi', 2],
      ['```ts', 1],
      ['# Guide\n```ts\nconst a = 1;\n~~~', 2],
      ['# Guide\n````ts\nconst a = 1;\n```', 2],
      ['# Guide\n```ts\n```not-a-closer\nstill inside', 2],
      ['# Guide\n```ts\n```not-a-closer', 2],
      ['# Guide\n```ts\nclosed()\n```\n\n~~~bash\necho unclosed', 6]
    ];

    for (const [input, expectedLine] of failingCases) {
      const findings = lintText('unclosed-code-fence', input);
      expect(findings).toHaveLength(1);
      expect(findings[0]?.line).toBe(expectedLine);
    }
  });

  it('accepts properly closed fences and ignores inner content', () => {
    const passingCases = [
      '# Guide\n```ts\nconst a = 1;\n```\n',
      '# Guide\n```ts\nconst a = 1;\n```',
      '# Guide\n~~~\necho hi\n~~~',
      '# Guide\n```ts\nconst a = 1;\n````',
      '# Guide\n````md\n```ts\ninner\n````',
      '# Guide\n```ts\n~~~\n```\n'
    ];

    for (const input of passingCases) {
      expect(lintText('unclosed-code-fence', input)).toHaveLength(0);
    }
  });
});
