title: Add a no-polite-filler rule
labels: rule, good first issue, difficulty: easy

## Context

Polite openers such as "please" and "kindly" can hide the action an instruction is asking an agent to perform. Add a focused rule that detects these openers in list items without flagging polite wording elsewhere in the document.

## What to do

- Add the `no-polite-filler` rule in its own rule file.
- Match list items whose first word is `please` or `kindly`, case-insensitively, allowing leading whitespace.
- Report the list item's line and the start of the matched word.
- Skip fenced code blocks and leave list items that use the phrase later in the sentence unchanged.
- Add table-driven failing and passing cases, then regenerate the rule index and rule documentation.

## Files you will touch

- `src/rules/no-polite-filler.ts`
- `test/rules/no-polite-filler.test.ts`
- Generated `src/rules/index.ts`, `docs/rules/no-polite-filler.md` and `docs/rules/README.md`

## Acceptance criteria

- `- Please restart the service.` and `- kindly review the diff.` are reported.
- `- Review the diff, please.` and `- Ask kindly when clarification is needed.` are not reported.
- The rule ignores matching text inside fenced code blocks.
- The generated registry and documentation are current and `npm run check` passes.

## Hints

- Use `doc.listItems` and `doc.isInCodeBlock(item.line)`.
- Use `test/helpers.ts` and `lintText(ruleId, text, options)` to keep the test table small.
- Follow the metadata shape used by the existing rules and run the focused test before the full check.
