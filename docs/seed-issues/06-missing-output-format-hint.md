title: Detect missing output-format hints
labels: rule, good first issue, difficulty: easy

## Context

An instruction that asks for structured or machine-readable output should name the expected format. Flag list items that request structured output but omit a concrete format hint.

## What to do

- Add the `missing-output-format-hint` rule in its own rule file.
- Match list items containing an output request such as `structured output`, `machine-readable output` or `serialize the result`.
- Accept an explicit format name such as JSON, YAML, CSV, XML or JSON Schema anywhere in the same list item.
- Report a matching request without a format hint at the list item's line.
- Ignore fenced code blocks and add table-driven failing and passing tests.
- Regenerate the rule index and rule documentation.

## Files you will touch

- `src/rules/missing-output-format-hint.ts`
- `test/rules/missing-output-format-hint.test.ts`
- Generated `src/rules/index.ts` and `docs/rules/`

## Acceptance criteria

- `- Return structured output.` is reported.
- `- Return structured output as JSON.` is accepted.
- Requests for prose or ordinary text without a structured-output cue are accepted.
- The rule ignores matching examples inside fenced code blocks.
- Generated files are current and `npm run check` passes.

## Hints

- Use `doc.listItems` so the rule remains focused on actionable instructions.
- Make format matching case-insensitive and use word boundaries to avoid accidental substring matches.
- Keep the metadata examples short and specific.
