import { execFileSync } from 'node:child_process';
import { writeFile } from 'node:fs/promises';

const raw = execFileSync('git', ['log', '--format=%aN <%aE>'], { encoding: 'utf8' }).trim();
const authors = [
  ...new Set(
    raw
      .split('\n')
      .map((entry) => entry.trim())
      .filter(Boolean)
  )
].sort((a, b) => a.localeCompare(b));
const content = `# Contributors\n\n${authors.map((author) => `- ${author}`).join('\n') || '- Aaqibhafeez Khan <githubaaqibhafeezkhan@gmail.com>'}\n`;
await writeFile('CONTRIBUTORS.md', content);
