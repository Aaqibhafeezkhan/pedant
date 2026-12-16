title: Detect duplicate headings
labels: rule, good first issue, difficulty: easy

## Context

Repeated headings make long instruction documents harder to scan and can hide accidental duplicated sections. Detect headings that have the same normalized text and report the later occurrence.

## What to do

- Add the `duplicate-heading` rule in its own rule file.
- Normalize heading text by lowercasing it, collapsing whitespace and removing punctuation and symbols.
- Compare all heading levels across the document and report each repeated heading after its first occurrence.
- Ignore fenced code content, which is already excluded from the document heading model.
- Add table-driven failing and passing cases, then regenerate the rule index and documentation.

## Files you will touch

- `src/rules/duplicate-heading.ts`
- `test/rules/duplicate-heading.test.ts`
- Generated `src/rules/index.ts`, `docs/rules/duplicate-heading.md` and `docs/rules/README.md`

## Acceptance criteria

- `## Deployment` and `### deployment!` are treated as duplicates.
- Differences in punctuation, capitalization and repeated whitespace do not prevent a match.
- Distinct heading text and a single occurrence are accepted.
- The diagnostic points to the later heading and includes the first heading's line in its message.
- Generated files are current and `npm run check` passes.

## Hints

- Use `doc.headings` rather than reparsing Markdown.
- The existing `normalizeInstruction` helper provides lowercase, whitespace and punctuation normalization.
- Keep the first occurrence in a map so each later duplicate can refer back to it.
