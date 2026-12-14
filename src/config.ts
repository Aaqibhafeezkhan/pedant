import { readFile } from 'node:fs/promises';
import { rules } from './rules/index.js';
import type { Severity } from './types.js';

export interface PedantConfig {
  rules: Record<string, Severity>;
  include: string[];
  ignore: string[];
}

export function validateConfig(value: unknown): PedantConfig {
  if (!isRecord(value)) throw new Error('config: expected an object');
  const allowed = new Set(['rules', 'include', 'ignore']);
  for (const key of Object.keys(value))
    if (!allowed.has(key)) throw new Error(`config.${key}: unknown key`);
  const severityMap: Record<string, Severity> = {};
  if (value.rules !== undefined) {
    if (!isRecord(value.rules)) throw new Error('config.rules: expected an object');
    const ids = new Set(rules.map((rule) => rule.id));
    for (const [id, severity] of Object.entries(value.rules)) {
      if (!ids.has(id)) throw new Error(`config.rules.${id}: unknown rule id`);
      if (severity !== 'error' && severity !== 'warn' && severity !== 'off')
        throw new Error(`config.rules.${id}: expected "error", "warn" or "off"`);
      severityMap[id] = severity;
    }
  }
  const include = validatePathList(value.include, 'config.include');
  const ignore = validatePathList(value.ignore, 'config.ignore');
  return { rules: severityMap, include, ignore };
}

export async function loadConfig(path: string): Promise<PedantConfig> {
  let parsed: unknown;
  try {
    parsed = JSON.parse(await readFile(path, 'utf8')) as unknown;
  } catch (error) {
    if (error instanceof SyntaxError)
      throw new Error(`config: invalid JSON in ${path}: ${error.message}`);
    throw new Error(
      `config: cannot read ${path}: ${error instanceof Error ? error.message : String(error)}`
    );
  }
  return validateConfig(parsed);
}

function validatePathList(value: unknown, key: string): string[] {
  if (value === undefined) return [];
  if (!Array.isArray(value)) throw new Error(`${key}: expected an array of paths`);
  return value.map((entry, index) => {
    if (typeof entry !== 'string' || entry.trim().length === 0)
      throw new Error(`${key}[${index}]: expected a non-empty path`);
    if (['*', '?', '[', ']', '{', '}'].some((character) => entry.includes(character)))
      throw new Error(`${key}[${index}]: glob patterns are not supported`);
    return entry;
  });
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}
