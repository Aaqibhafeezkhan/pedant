title: Build a permissively licensed instruction fixture corpus
labels: docs, help wanted, difficulty: medium

## Context

Collect public instruction files only when their license permits redistribution and add source/license attribution for every fixture. This contribution should remain small enough for a newcomer to complete in one focused sitting.

## What to do

- Read the existing document model, rule contract and nearby tests before editing.
- Implement the behavior described above with deterministic diagnostics and clear messages.
- Add a failing-case table and a passing-case table, including a boundary case.
- Update generated documentation or the relevant integration guide when behavior or configuration changes.

## Files you will touch

- `src/document.ts` or the focused module under `src/rules/` when the document model or lint behavior changes.
- `test/` for regression coverage.
- `docs/` for contributor-facing behavior and generated rule documentation when applicable.

## Acceptance criteria

- The new behavior matches the issue description and does not change unrelated rules.
- Tests cover the normal case, a passing case and a meaningful edge case.
- Generated files are current and `npm run check` passes.
- No runtime dependency, code comment, emoji, placeholder or unrelated refactor is introduced.

## Hints

- Use `test/helpers.ts` and `lintText(ruleId, text, options)` for rule tests.
- Keep line and column information stable, and make diagnostics actionable.
- Run the focused test first, then the full repository check.
