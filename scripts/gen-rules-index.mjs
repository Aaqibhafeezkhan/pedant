import { format, resolveConfig } from 'prettier';
import process from 'node:process';
import { readdir, readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';

const directory = resolve('src/rules');
const files = (await readdir(directory))
  .filter((name) => name.endsWith('.ts') && name !== 'index.ts')
  .sort();
const entries = [];
for (const name of files) {
  const content = await readFile(resolve(directory, name), 'utf8');
  const match = content.match(
    /export const meta = JSON\.parse\(\s*'(.*?)'\s*\)\s*as Rule\['meta'\];/s
  );
  if (!match) throw new Error(`Cannot read rule metadata from ${name}`);
  const meta = JSON.parse(match[1]);
  if (!meta.summary || !meta.defaultSeverity)
    throw new Error(`Incomplete rule metadata in ${name}`);
  const id = name.slice(0, -3);
  const local = id
    .split('-')
    .map((part, index) => (index === 0 ? part : part[0].toUpperCase() + part.slice(1)))
    .join('');
  entries.push({ id, local });
}
const output = `${entries.map(({ id, local }) => `import { rule as ${local} } from './${id}.js';`).join('\n')}\nimport type { Rule } from '../types.js';\n\nexport const rules: Rule[] = [\n${entries.map(({ local }) => `  ${local}`).join(',\n')}\n];\n\nexport const rulesById = new Map(rules.map((rule) => [rule.id, rule]));\n`;
const target = resolve(directory, 'index.ts');
const formattedOutput = await format(output, {
  ...((await resolveConfig(target)) ?? {}),
  filepath: target
});
if (process.argv.includes('--verify')) {
  if ((await readFile(target, 'utf8')) !== formattedOutput)
    throw new Error('src/rules/index.ts is stale; run npm run gen:rules-index');
} else {
  await writeFile(target, formattedOutput);
}
