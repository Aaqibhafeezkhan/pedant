import { rule as brokenRelativeLink } from './broken-relative-link.js';
import { rule as contradictoryAlwaysNever } from './contradictory-always-never.js';
import { rule as duplicateHeading } from './duplicate-heading.js';
import { rule as duplicateInstruction } from './duplicate-instruction.js';
import { rule as emptySection } from './empty-section.js';
import { rule as excessiveLength } from './excessive-length.js';
import { rule as hardcodedSecret } from './hardcoded-secret.js';
import { rule as headingSkipLevel } from './heading-skip-level.js';
import { rule as inconsistentListMarkers } from './inconsistent-list-markers.js';
import { rule as leftoverTodo } from './leftover-todo.js';
import { rule as maxNestingDepth } from './max-nesting-depth.js';
import { rule as missingOutputFormatHint } from './missing-output-format-hint.js';
import { rule as missingTitle } from './missing-title.js';
import { rule as noPoliteFiller } from './no-polite-filler.js';
import { rule as shoutingOveruse } from './shouting-overuse.js';
import { rule as tableRowWidth } from './table-row-width.js';
import { rule as unclosedCodeFence } from './unclosed-code-fence.js';
import { rule as undefinedTerm } from './undefined-term.js';
import { rule as unresolvedTemplateVariable } from './unresolved-template-variable.js';
import { rule as vagueInstruction } from './vague-instruction.js';
import type { Rule } from '../types.js';

export const rules: Rule[] = [
  brokenRelativeLink,
  contradictoryAlwaysNever,
  duplicateHeading,
  duplicateInstruction,
  emptySection,
  excessiveLength,
  hardcodedSecret,
  headingSkipLevel,
  inconsistentListMarkers,
  leftoverTodo,
  maxNestingDepth,
  missingOutputFormatHint,
  missingTitle,
  noPoliteFiller,
  shoutingOveruse,
  tableRowWidth,
  unclosedCodeFence,
  undefinedTerm,
  unresolvedTemplateVariable,
  vagueInstruction
];

export const rulesById = new Map(rules.map((rule) => [rule.id, rule]));
