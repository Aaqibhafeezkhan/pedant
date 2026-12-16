import { readdir, stat } from 'node:fs/promises';
import { basename, extname, isAbsolute, relative, resolve, sep } from 'node:path';
import process from 'node:process';

const defaultNames = new Set(['AGENTS.md', 'CLAUDE.md', 'GEMINI.md', '.cursorrules']);
const skippedDirectories = new Set(['node_modules', '.git', 'dist']);

export function isInstructionFile(path: string): boolean {
  const name = basename(path);
  return (
    defaultNames.has(name) ||
    name.endsWith('.prompt.md') ||
    name.endsWith('.system.md') ||
    extname(path).toLowerCase() === '.md'
  );
}

export async function discoverFiles(
  paths: string[],
  include: string[] = [],
  ignore: string[] = []
): Promise<string[]> {
  const explicit = paths.length > 0;
  const seeds = explicit ? paths : include.length > 0 ? include : ['.'];
  const files = new Set<string>();
  for (const seed of seeds)
    await walk(resolve(seed), !explicit && include.length === 0, files, explicit);
  const ignored = ignore.map((path) => resolve(path));
  return [...files]
    .filter(
      (path) =>
        !ignored.some((entry) => {
          const relativePath = relative(entry, path);
          return (
            relativePath === '' ||
            (relativePath !== '..' &&
              !relativePath.startsWith(`..${sep}`) &&
              !isAbsolute(relativePath))
          );
        })
    )
    .sort();
}

async function walk(
  path: string,
  defaultsOnly: boolean,
  output: Set<string>,
  explicitFile = false
): Promise<void> {
  let details;
  try {
    details = await stat(path);
  } catch (error) {
    throw new Error(
      `Cannot access path ${path}: ${error instanceof Error ? error.message : String(error)}`
    );
  }
  if (details.isFile()) {
    if (explicitFile || (defaultsOnly ? isDefaultTarget(path) : isInstructionFile(path)))
      output.add(path);
    return;
  }
  if (!details.isDirectory()) return;
  const entries = await readdir(path, { withFileTypes: true });
  for (const entry of entries) {
    if (entry.isDirectory() && skippedDirectories.has(entry.name)) continue;
    await walk(resolve(path, entry.name), defaultsOnly, output);
  }
}

function isDefaultTarget(path: string): boolean {
  const name = basename(path);
  const relativePath = relative(process.cwd(), path).split(sep).join('/');
  return (
    defaultNames.has(name) ||
    relativePath === '.github/copilot-instructions.md' ||
    name.endsWith('.prompt.md') ||
    name.endsWith('.system.md')
  );
}
