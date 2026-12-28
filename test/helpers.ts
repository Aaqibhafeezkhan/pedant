import { lintText as runLint } from '../src/lint.js';
import { rulesById } from '../src/rules/index.js';
import type { RuleOptions } from '../src/types.js';

export function lintText(
  ruleId: string,
  text: string,
  options: RuleOptions = {},
  filePath?: string
) {
  const rule = rulesById.get(ruleId);
  if (!rule) throw new Error(`Unknown rule: ${ruleId}`);
  return runLint(text, options, filePath).filter((finding) => finding.ruleId === ruleId);
}
