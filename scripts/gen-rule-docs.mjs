import { format } from 'prettier';
import process from 'node:process';
import { mkdir, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';

const renderExample = (value) => value.replaceAll('\\n', '\n');

const source = resolve('src/rules');
const destination = resolve('docs/rules');
const verify = process.argv.includes('--verify');
await mkdir(destination, { recursive: true });
const files = (await readdir(source))
  .filter((name) => name.endsWith('.ts') && name !== 'index.ts')
  .sort();
const entries = [];
for (const name of files) {
  const content = await readFile(resolve(source, name), 'utf8');
  const match = content.match(
    /export const meta = JSON\.parse\(\s*'(.*?)'\s*\)\s*as Rule\['meta'\];/s
  );
  if (!match) throw new Error(`Cannot read rule metadata from ${name}`);
  const meta = JSON.parse(match[1]);
  const id = name.slice(0, -3);
  entries.push({ id, meta });
  const page = `# ${id}\n\n${meta.summary}\n\n## Rationale\n\n${meta.rationale}\n\n## Bad example\n\n\`\`\`md\n${renderExample(meta.badExample)}\n\`\`\`\n\n## Good example\n\n\`\`\`md\n${renderExample(meta.goodExample)}\n\`\`\`\n\n## Default severity\n\n${meta.defaultSeverity}\n`;
  const target = resolve(destination, `${id}.md`);
  const formattedPage = await format(page, { filepath: target });
  if (verify) {
    if ((await readFile(target, 'utf8').catch(() => '')) !== formattedPage)
      throw new Error(`${target} is stale; run npm run gen:rule-docs`);
  } else {
    await writeFile(target, formattedPage);
  }
}
const catalog = `# Rule catalog\n\n| Rule | Default severity | Summary |\n| --- | --- | --- |\n${entries.map(({ id, meta }) => `| [${id}](./${id}.md) | ${meta.defaultSeverity} | ${meta.summary} |`).join('\n')}\n`;
const index = resolve(destination, 'README.md');
const formattedCatalog = await format(catalog, { filepath: index });
if (verify) {
  if ((await readFile(index, 'utf8').catch(() => '')) !== formattedCatalog)
    throw new Error(`${index} is stale; run npm run gen:rule-docs`);
} else {
  await writeFile(index, formattedCatalog);
}
const expected = new Set([...entries.map(({ id }) => `${id}.md`), 'README.md']);
for (const entry of await readdir(destination, { withFileTypes: true })) {
  if (!entry.isFile() || !entry.name.endsWith('.md') || expected.has(entry.name)) continue;
  const stale = resolve(destination, entry.name);
  if (verify) throw new Error(`${stale} is stale; remove obsolete generated rule documentation`);
  await rm(stale);
}
