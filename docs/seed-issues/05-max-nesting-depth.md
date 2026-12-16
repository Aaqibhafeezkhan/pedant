title: Add a maximum list nesting depth rule
labels: rule, good first issue, difficulty: easy

## Context

Deeply nested instructions are difficult to read and easy to misinterpret. Add a rule that warns when a list item exceeds a configurable nesting depth.

## What to do

- Add the `max-nesting-depth` rule in its own rule file.
- Add `maxNestingDepth` to `RuleOptions` with a default limit of 3 nested levels.
- Treat a top-level list item as depth 0 and report items whose depth is greater than the configured limit.
- Include the measured depth and configured limit in the diagnostic message.
- Add table-driven failing and passing cases for the default and a custom limit, then regenerate the registry and docs.

## Files you will touch

- `src/types.ts`
- `src/rules/max-nesting-depth.ts`
- `test/rules/max-nesting-depth.test.ts`
- Generated `src/rules/index.ts` and `docs/rules/`

## Acceptance criteria

- A list item at depth 3 is accepted with the default limit.
- A list item at depth 4 is reported with the default limit.
- A custom limit changes the boundary as expected.
- Multiple deep items are reported at their own lines.
- Items inside fenced code blocks are not reported.
- Generated files are current and `npm run check` passes.

## Hints

- `parseDocument` already calculates `ListItem.depth` from indentation.
- Follow the `maxTokens` option pattern in `RuleOptions` and the `excessive-length` rule.
- Keep the option available to library callers without adding a new CLI flag.
