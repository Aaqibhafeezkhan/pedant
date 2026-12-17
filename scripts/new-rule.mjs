import process from 'node:process';
import { format, resolveConfig } from 'prettier';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const prettierOptions = (await resolveConfig(fileURLToPath(import.meta.url))) ?? {};

const id = process.argv[2] ?? '';
if (!/^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/.test(id))
  throw new Error('Rule id must be kebab-case and begin with a lowercase letter.');
const rulePath = resolve('src/rules', `${id}.ts`);
const testPath = resolve('test/rules', `${id}.test.ts`);
if (
  (await readFile(rulePath, 'utf8').catch(() => null)) !== null ||
  (await readFile(testPath, 'utf8').catch(() => null)) !== null
)
  throw new Error(`Rule already exists: ${id}`);
const meta = JSON.stringify({
  summary: `Checks ${id.replaceAll('-', ' ')} using the generated example marker.`,
  rationale: 'Clear, testable instructions help contributors maintain reliable agent guidance.',
  badExample: 'Include pedant-rule-example in an instruction.',
  goodExample: 'Write a specific instruction without the example marker.',
  defaultSeverity: 'warn'
});
const rule = `import type { Rule } from '../types.js';\nimport { diagnostic } from '../rule-utils.js';\nexport const meta = JSON.parse('${meta}') as Rule['meta'];\nexport const rule: Rule = {\n  id: '${id}',\n  meta,\n  check(doc) {\n    return doc.lines.filter((line) => !doc.isInCodeBlock(line.number) && line.text.includes('pedant-rule-example')).map((line) => diagnostic(this.id, 'warn', 'Remove the generated example marker.', line.number));\n  }\n};\n`;
const test = `import { describe, expect, it } from 'vitest';\nimport { lintText } from '../helpers.js';\n\ndescribe('${id}', () => {\n  it('reports failing cases', () => {\n    const failingCases = [['# Example\\npedant-rule-example', 2]] as const;\n    for (const [input, line] of failingCases) expect(lintText('${id}', input).map((finding) => finding.line)).toContain(line);\n  });\n  it('accepts passing cases', () => {\n    const passingCases = ['# Example\\nA clear instruction.'];\n    for (const input of passingCases) expect(lintText('${id}', input)).toHaveLength(0);\n  });\n});\n`;
await mkdir(resolve('src/rules'), { recursive: true });
await mkdir(resolve('test/rules'), { recursive: true });
await writeFile(rulePath, await format(rule, { ...prettierOptions, filepath: rulePath }), { flag: 'wx' });
await writeFile(testPath, await format(test, { ...prettierOptions, filepath: testPath }), { flag: 'wx' });
for (const script of ['gen-rules-index.mjs', 'gen-rule-docs.mjs']) await import(`./${script}`);
process.stdout.write(`Created ${rulePath} and ${testPath}; generated registry and rule docs.\n`);
