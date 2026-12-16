title: Add config extends support
labels: feature, help wanted, difficulty: medium

## Context

Teams often share a base Pedant configuration across repositories. Support one or more inherited config files while preserving the current handwritten validation and deterministic config behavior.

## What to do

- Add an `extends` key that accepts a relative path to another Pedant config file.
- Resolve each inherited path relative to the config file that declares it, not the process working directory.
- Support nested inheritance and detect cycles with a readable path chain.
- Merge rule severities so the current file overrides inherited values.
- Let a child config's `include` and `ignore` arrays replace the inherited arrays when supplied; otherwise inherit the parent arrays.
- Keep unknown keys, unknown rule ids and invalid path values as config errors that identify the exact key.
- Add tests for single-level and nested inheritance, precedence, missing files, invalid JSON and cycles.

## Files you will touch

- `src/config.ts`
- `test/config.test.ts`
- `README.md` configuration section
- `docs/recipes.md` if an inheritance example is useful

## Acceptance criteria

- A config without `extends` behaves exactly as it does today.
- Relative paths are resolved from the declaring config file.
- Child rule values override inherited values without dropping unrelated inherited rules.
- A child array replaces the inherited array only when the child specifies that key.
- Cycles and missing parent files exit with code 2 and name the offending config path.
- No network access, runtime dependency or glob support is introduced.
- `npm run check` passes.

## Hints

- Keep parsing and validation separate from recursive loading.
- Track the active absolute config paths to detect cycles before reading a file twice.
- Add a helper for merging already validated config objects so precedence is easy to test.
