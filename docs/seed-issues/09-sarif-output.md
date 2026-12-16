title: Add SARIF output
labels: feature, help wanted, difficulty: medium

## Context

SARIF 2.1.0 is a standard format for exchanging static-analysis findings. Add a machine-readable output option so other code-scanning tools can ingest Pedant diagnostics without changing the existing text or JSON formats.

## What to do

- Add `sarif` as a supported value for `pedant check --format`.
- Produce a SARIF 2.1.0 document with the required schema URI, version, tool driver, rule descriptors and results.
- Map each diagnostic to its rule id, severity, message, file URI, one-based line and column.
- Escape paths and messages through JSON serialization rather than manual string concatenation.
- Keep the existing text and JSON output formats byte-for-byte stable.
- Add formatter and CLI tests for an empty result set, multiple files, error and warning levels, and paths containing spaces.

## Files you will touch

- `src/format.ts`
- `src/cli.ts`
- `src/index.ts` if the library exports a SARIF formatter
- `test/format.test.ts` and CLI tests
- `README.md` and `docs/recipes.md`

## Acceptance criteria

- `pedant check --format sarif` emits valid JSON with SARIF version `2.1.0`.
- The SARIF rule table contains the rules that produced findings.
- Error diagnostics map to SARIF error level and warnings map to warning level.
- Every result includes a stable file location, line and column.
- Existing text and JSON output behavior is unchanged.
- No network call, runtime dependency or automation integration is added.
- `npm run check` passes.

## Hints

- Keep SARIF mapping in a focused formatter rather than mixing it into rule implementations.
- Use parsed JSON assertions in tests for required fields and exact location values.
- Keep the schema URL as a literal string and do not fetch it at runtime.
