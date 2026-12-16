title: Detect inconsistent list markers
labels: rule, good first issue, difficulty: easy

## Context

A single unordered list that mixes hyphens, asterisks and plus signs is visually inconsistent. Report the first item that changes the marker within the same contiguous list and nesting depth.

## What to do

- Add the `inconsistent-list-markers` rule in its own rule file.
- Read the original list marker from the source line for each parsed list item.
- Compare only unordered markers (`-`, `*` and `+`) within a contiguous sequence at the same depth.
- Reset the comparison when a non-list line, blank line or depth change breaks the sequence.
- Do not report ordered-list markers.
- Add table-driven tests and regenerate the rule index and rule documentation.

## Files you will touch

- `src/rules/inconsistent-list-markers.ts`
- `test/rules/inconsistent-list-markers.test.ts`
- Generated `src/rules/index.ts` and `docs/rules/`

## Acceptance criteria

- A contiguous list using `-` and then `*` at the same depth reports the first changed marker.
- A list using one marker consistently is accepted.
- Nested lists are evaluated independently from their parent list.
- A blank line or a non-list paragraph starts a new sequence.
- Ordered lists are not reported.
- Generated files are current and `npm run check` passes.

## Hints

- `ListItem` exposes a one-based line number and depth; use `doc.lines[item.line - 1]` to inspect the marker.
- Keep a small state record for the active depth and marker.
- Avoid changing the document model unless the existing source line provides insufficient information.
