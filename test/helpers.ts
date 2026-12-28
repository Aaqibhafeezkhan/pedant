import { lintText as runLint, type LintOptions } from '../src/lint.js';
import { rulesById } from '../src/rules/index.js';

export function lintText(
  ruleId: string,
  text: string,
  options: LintOptions = {},
  filePath?: string
) {
  const rule = rulesById.get(ruleId);
  if (!rule) throw new Error(`Unknown rule: ${ruleId}`);
  return runLint(text, options, filePath).filter((finding) => finding.ruleId === ruleId);
}
