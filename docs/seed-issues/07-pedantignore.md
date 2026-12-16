title: Support a .pedantignore file
labels: feature, good first issue, difficulty: easy

## Context

Repositories need a simple way to exclude generated instruction files without repeating paths in every config file. Add optional support for a root `.pedantignore` file containing one path per line.

## What to do

- Read `src/config.ts` and `src/files.ts` to understand the existing ignore-path handling.
- Read `.pedantignore` from the current working directory when it exists.
- Trim each line, skip blank lines and resolve relative entries from the current working directory.
- Combine file entries with the existing `ignore` list from `pedant.config.json` without changing the behavior of explicit ignore paths.
- Keep the format globs-free and report an actionable config error for unsupported wildcard characters.
- Add filesystem tests for missing files, blank lines, relative files, directories and interaction with configured ignores.

## Files you will touch

- `src/files.ts` or a focused ignore-file loader
- `src/config.ts` only if shared path validation is needed
- `test/files.test.ts` and `test/config.test.ts`

## Acceptance criteria

- A missing `.pedantignore` file behaves exactly as it does today.
- A listed file or directory is excluded from discovery.
- Blank lines are ignored and paths are resolved relative to the repository root.
- Configured ignore entries continue to work alongside file entries.
- No glob syntax or runtime dependency is introduced.
- `npm run check` passes.

## Hints

- Use Node's `node:fs/promises` APIs and keep path matching in one place.
- Add tests using temporary directories so the test suite does not depend on a real repository fixture.
- Preserve explicit path behavior and the existing `node_modules`, `.git` and `dist` exclusions.
