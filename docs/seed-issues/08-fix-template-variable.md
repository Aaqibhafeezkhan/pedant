title: Add a safe --fix mode for unresolved template variables
labels: feature, help wanted, difficulty: hard

## Context

Authors sometimes use a consistent set of template values across a prompt. Provide an explicit, deterministic way to replace unresolved template variables without silently guessing values or changing unrelated text.

## What to do

- Define a replacement-map JSON format keyed by the exact placeholder text, for example `{{customer_name}}`.
- Add a `--fix` option to `pedant check` that applies only to `unresolved-template-variable` findings with an exact replacement-map entry.
- Require an explicit replacement-map path when `--fix` is used; do not prompt interactively or infer replacement values.
- Replace only recognized placeholders outside fenced code blocks and preserve all other file content.
- Write changes atomically so an interrupted write cannot leave a partially modified instruction file.
- Re-run the affected rule after writing and report unresolved placeholders that had no replacement entry.
- Add tests for successful replacement, missing map entries, malformed maps, code fences, multiple files and safe-write failures.

## Files you will touch

- `src/cli.ts`
- `src/lint.ts` or focused fix logic
- `src/rules/unresolved-template-variable.ts` only if shared matching logic is needed
- `test/` for CLI and fix regression tests
- `docs/recipes.md` and `README.md` for the new command behavior

## Acceptance criteria

- No file is modified unless `--fix` and a valid replacement map are both supplied.
- Only exact placeholder keys are replaced, and replacement values are treated as literal text.
- Fenced code content and unrelated files remain unchanged.
- Writes use a temporary file in the same directory followed by an atomic rename.
- A failed write leaves the original file intact.
- Unmapped placeholders remain diagnostics and are never guessed.
- The default `check` command remains read-only and `npm run check` passes.

## Hints

- Keep the existing check path read-only unless the user explicitly supplies the fix options.
- Validate the replacement map with a handwritten validator and exact key paths.
- Use temporary directories in tests and compare complete file contents before and after each run.
