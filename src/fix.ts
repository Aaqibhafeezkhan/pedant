import { randomUUID } from 'node:crypto';
import { lstat, readFile, rename, rm, writeFile } from 'node:fs/promises';
import { basename, dirname, join } from 'node:path';
import { parseDocument } from './document.js';
import { findUnresolvedPlaceholders } from './placeholders.js';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function validateReplacementMap(value: unknown): Map<string, string> {
  if (!isRecord(value)) throw new Error('replacement map: expected an object');
  const entries = Object.entries(value);
  if (entries.length === 0) throw new Error('replacement map: expected at least one entry');
  const replacements = new Map<string, string>();
  for (const [placeholder, replacement] of entries) {
    const recognized = findUnresolvedPlaceholders(placeholder);
    if (recognized.length !== 1 || recognized[0][0] !== placeholder)
      throw new Error(
        'replacement map.' +
          placeholder +
          ': expected one exact recognized unresolved-template placeholder'
      );
    if (typeof replacement !== 'string')
      throw new Error('replacement map.' + placeholder + ': expected a string value');
    replacements.set(placeholder, replacement);
  }
  return replacements;
}

export async function loadReplacementMap(path: string): Promise<Map<string, string>> {
  let parsed: unknown;
  try {
    parsed = JSON.parse(await readFile(path, 'utf8')) as unknown;
  } catch (error) {
    if (error instanceof SyntaxError)
      throw new Error('replacement map: invalid JSON in ' + path + ': ' + error.message);
    throw new Error(
      'replacement map: cannot read ' +
        path +
        ': ' +
        (error instanceof Error ? error.message : String(error))
    );
  }
  return validateReplacementMap(parsed);
}

export function countUnresolvedPlaceholders(content: string): number {
  const document = parseDocument(content);
  return document.lines.reduce((count, line) => {
    if (document.isInCodeBlock(line.number)) return count;
    return count + findUnresolvedPlaceholders(line.text).length;
  }, 0);
}

export function applyReplacementMap(
  content: string,
  replacements: Map<string, string>
): { content: string; count: number } {
  const document = parseDocument(content);
  const segments = content.split(/(\r\n|\n|\r)/);
  let count = 0;
  let output = '';
  for (let index = 0; index < segments.length; index += 2) {
    const lineNumber = index / 2 + 1;
    const line = segments[index];
    if (document.isInCodeBlock(lineNumber)) {
      output += line + (segments[index + 1] ?? '');
      continue;
    }
    let cursor = 0;
    let updatedLine = '';
    for (const match of findUnresolvedPlaceholders(line)) {
      const placeholder = match[0];
      const start = match.index ?? 0;
      updatedLine += line.slice(cursor, start);
      if (replacements.has(placeholder)) {
        updatedLine += replacements.get(placeholder) ?? '';
        count += 1;
      } else {
        updatedLine += placeholder;
      }
      cursor = start + placeholder.length;
    }
    output += updatedLine + line.slice(cursor) + (segments[index + 1] ?? '');
  }
  return { content: output, count };
}

export async function applyFixesToFile(
  path: string,
  replacements: Map<string, string>
): Promise<number> {
  const details = await lstat(path);
  if (!details.isFile() || details.isSymbolicLink())
    throw new Error('fix: refusing to modify a non-regular file: ' + path);
  const original = await readFile(path, 'utf8');
  const updated = applyReplacementMap(original, replacements);
  if (updated.count === 0) return 0;

  const temporaryPath = join(dirname(path), '.' + basename(path) + '.' + randomUUID() + '.tmp');
  try {
    await writeFile(temporaryPath, updated.content, {
      encoding: 'utf8',
      flag: 'wx',
      mode: details.mode & 0o777
    });
    await rename(temporaryPath, path);
  } catch (error) {
    await rm(temporaryPath, { force: true }).catch(() => undefined);
    throw new Error(
      'fix: could not atomically update ' +
        path +
        ': ' +
        (error instanceof Error ? error.message : String(error))
    );
  }
  return updated.count;
}
