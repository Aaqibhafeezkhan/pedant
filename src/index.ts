export { parseDocument } from './document.js';
export { discoverFiles, isInstructionFile } from './files.js';
export { lintFile, lintText, resolveSeverities } from './lint.js';
export { formatJson, formatText } from './format.js';
export { formatSarif } from './sarif.js';
export { validateConfig, loadConfig } from './config.js';
export { rules, rulesById } from './rules/index.js';
export type {
  CodeBlockRange,
  Diagnostic,
  DocumentModel,
  FileResult,
  Heading,
  Line,
  ListItem,
  Rule,
  RuleMeta,
  RuleOptions,
  Severity
} from './types.js';
export type { LintOptions } from './lint.js';
export type { PedantConfig, RuleOverride } from './config.js';
