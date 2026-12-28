import { readFile } from 'node:fs/promises';
import { rules } from './rules/index.js';
import type { Severity } from './types.js';

export interface RuleOverride {
  paths: string[];
  rules: Record<string, Severity>;
}

export interface PedantConfig {
  rules: Record<string, Severity>;
  include: string[];
  ignore: string[];
  overrides: RuleOverride[];
}

const globCharacters = ['*', '?', '[', ']', '{', '}'];

export function validateConfig(value: unknown): PedantConfig {
  if (!isRecord(value)) throw new Error('config: expected an object');
  const allowed = new Set(['rules', 'include', 'ignore', 'overrides']);
  for (const key of Object.keys(value))
    if (!allowed.has(key)) throw new Error(`config.${key}: unknown key`);
  const severityMap = validateSeverityMap(value.rules, 'config.rules');
  const include = validatePathList(value.include, 'config.include');
  const ignore = validatePathList(value.ignore, 'config.ignore');
  const overrides = validateOverrides(value.overrides);
  return { rules: severityMap, include, ignore, overrides };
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

function validateSeverityMap(
  value: unknown,
  key: string,
  required = false
): Record<string, Severity> {
  const severityMap: Record<string, Severity> = {};
  if (value === undefined) {
    if (required) throw new Error(`${key}: expected an object`);
    return severityMap;
  }
  if (!isRecord(value)) throw new Error(`${key}: expected an object`);
  const ids = new Set(rules.map((rule) => rule.id));
  for (const [id, severity] of Object.entries(value)) {
    if (!ids.has(id)) throw new Error(`${key}.${id}: unknown rule id`);
    if (severity !== 'error' && severity !== 'warn' && severity !== 'off')
      throw new Error(`${key}.${id}: expected "error", "warn" or "off"`);
    severityMap[id] = severity;
  }
  if (required && Object.keys(severityMap).length === 0)
    throw new Error(`${key}: expected at least one rule`);
  return severityMap;
}

function validatePathList(value: unknown, key: string): string[] {
  if (value === undefined) return [];
  if (!Array.isArray(value)) throw new Error(`${key}: expected an array of paths`);
  return value.map((entry, index) => {
    if (typeof entry !== 'string' || entry.trim().length === 0)
      throw new Error(`${key}[${index}]: expected a non-empty path`);
    if (globCharacters.some((character) => entry.includes(character)))
      throw new Error(`${key}[${index}]: glob patterns are not supported`);
    return entry;
  });
}

function validateOverrides(value: unknown): RuleOverride[] {
  if (value === undefined) return [];
  if (!Array.isArray(value)) throw new Error('config.overrides: expected an array');
  return value.map((entry, index) => {
    const key = `config.overrides[${index}]`;
    if (!isRecord(entry)) throw new Error(`${key}: expected an object`);
    for (const name of Object.keys(entry))
      if (name !== 'paths' && name !== 'rules') throw new Error(`${key}.${name}: unknown key`);
    const paths = validateOverridePaths(entry.paths, `${key}.paths`);
    const rulesMap = validateSeverityMap(entry.rules, `${key}.rules`, true);
    return { paths, rules: rulesMap };
  });
}

function validateOverridePaths(value: unknown, key: string): string[] {
  if (!Array.isArray(value)) throw new Error(`${key}: expected an array of paths`);
  if (value.length === 0) throw new Error(`${key}: expected at least one path`);
  return value.map((entry, index) => {
    const item = `${key}[${index}]`;
    if (typeof entry !== 'string' || entry.trim().length === 0)
      throw new Error(`${item}: expected a non-empty path`);
    if (globCharacters.some((character) => entry.includes(character)))
      throw new Error(`${item}: glob patterns are not supported`);
    return normalizeOverridePath(entry, item);
  });
}

function normalizeOverridePath(entry: string, key: string): string {
  const unified = entry.trim().replaceAll('\\', '/');
  if (unified.startsWith('/') || /^[A-Za-z]:\//.test(unified))
    throw new Error(`${key}: expected a relative path`);
  const segments = unified
    .replace(/^(?:\.\/)+/, '')
    .split('/')
    .filter((segment) => segment.length > 0);
  if (segments.length === 0 || segments.some((segment) => segment === '.' || segment === '..'))
    throw new Error(`${key}: expected a relative path without "." or ".." segments`);
  return segments.join('/');
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}
