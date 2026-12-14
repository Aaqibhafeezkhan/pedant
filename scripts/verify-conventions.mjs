import process from 'node:process';
import { readdir, readFile } from 'node:fs/promises';
import { resolve, relative } from 'node:path';

const roots = ['src', 'test', 'scripts'];
const issues = [];
const emoji = /\p{Extended_Pictographic}/u;
const unfinished = ['TO' + 'DO', 'FIX' + 'ME', 'T' + 'BD', 'X' + 'XX'];
async function visit(path) {
  for (const entry of await readdir(path, { withFileTypes: true })) {
    const target = resolve(path, entry.name);
    if (entry.isDirectory()) await visit(target);
    else if (/\.(?:ts|mjs|js|sh)$/.test(entry.name)) {
      const lines = (await readFile(target, 'utf8')).split(/\r?\n/);
      lines.forEach((line, index) => {
        const trimmed = line.trimStart();
        const slashPair = '/'.repeat(2);
        const hasCommentStart =
          trimmed.startsWith(slashPair) ||
          trimmed.startsWith('/' + '*') ||
          trimmed.startsWith('* ');
        const hasLineComment = line.includes(` ${slashPair}`) || line.includes(`\t${slashPair}`);
        const hasBlockComment =
          trimmed.startsWith('/' + '*') ||
          (line.includes(' ' + '/' + '*') && line.includes('*' + '/'));
        const hasShellComment = target.endsWith('.sh') && trimmed.startsWith('#');
        const hasUnfinished = unfinished.some((marker) => new RegExp(`\\b${marker}\\b`).test(line));
        if (
          hasCommentStart ||
          hasLineComment ||
          hasBlockComment ||
          hasShellComment ||
          hasUnfinished ||
          emoji.test(line)
        )
          issues.push(`${relative(process.cwd(), target)}:${index + 1}: forbidden convention`);
      });
    }
  }
}
for (const root of roots) await visit(resolve(root));
if (issues.length) {
  process.stderr.write(`${issues.join('\n')}\n`);
  process.exitCode = 1;
} else {
  process.stdout.write('Source, tests, and scripts follow repository conventions.\n');
}
