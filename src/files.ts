import { readFile, readdir, stat } from 'node:fs/promises';
import path, { basename, extname, relative, resolve, sep } from 'node:path';
import type { PlatformPath } from 'node:path';
import process from 'node:process';

const defaultNames = new Set(['AGENTS.md', 'CLAUDE.md', 'GEMINI.md', '.cursorrules']);
const skippedDirectories = new Set(['node_modules', '.git', 'dist']);
const unsupportedIgnoreCharacters = ['*', '?', '[', ']', '{', '}'];

export function isInstructionFile(path: string): boolean {
  const name = basename(path);
  return (
    defaultNames.has(name) ||
    name.endsWith('.prompt.md') ||
    name.endsWith('.system.md') ||
    ['.md', '.mdx'].includes(extname(path).toLowerCase())
  );
}

export async function loadPedantIgnore(root = process.cwd()): Promise<string[]> {
  const ignoreFile = resolve(root, '.pedantignore');
  let content: string;
  try {
    content = await readFile(ignoreFile, 'utf8');
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') return [];
    throw new Error(
      `Cannot read ${ignoreFile}: ${error instanceof Error ? error.message : String(error)}`
    );
  }

  return content.split(/\r?\n/).flatMap((line, index) => {
    const entry = line.trim();
    if (!entry) return [];
    if (unsupportedIgnoreCharacters.some((character) => entry.includes(character)))
      throw new Error(`.pedantignore line ${index + 1}: glob patterns are not supported`);
    return [resolve(root, entry.replaceAll('\\', '/'))];
  });
}

export function matchesPathPattern(pattern: string, relativePath: string): boolean {
  const normalized = relativePath.replaceAll('\\', '/').replace(/^(?:\.\/)+/, '');
  return normalized === pattern || normalized.startsWith(`${pattern}/`);
}

export function isPathInside(
  entry: string,
  candidate: string,
  api: Pick<PlatformPath, 'relative' | 'isAbsolute' | 'sep'> = path
): boolean {
  const relativePath = api.relative(entry, candidate);
  return (
    relativePath === '' ||
    (relativePath !== '..' &&
      !relativePath.startsWith(`..${api.sep}`) &&
      !api.isAbsolute(relativePath))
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
  return [...files].filter((file) => !ignored.some((entry) => isPathInside(entry, file))).sort();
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
