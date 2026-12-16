title: Add Windows path handling tests
labels: chore, good first issue, difficulty: easy

## Context

File discovery, ignore matching and relative-link checks must behave predictably on Windows paths. Add focused regression tests for Windows separators and drive-qualified paths without making the test suite depend on a Windows runner.

## What to do

- Review path handling in `src/files.ts` and `src/rules/broken-relative-link.ts`.
- Add platform-independent test cases using Node's `node:path` and `node:path/win32` APIs.
- Cover drive-letter paths, backslash separators, parent-directory checks and ignored directory boundaries.
- Verify that a sibling directory whose name begins with an ignored directory's name is not ignored accidentally.
- Keep behavior changes limited to path normalization needed to pass the regression cases.

## Files you will touch

- `test/files.test.ts`
- `test/rules/broken-relative-link.test.ts`
- `src/files.ts` or `src/rules/broken-relative-link.ts` only when a test exposes a real defect

## Acceptance criteria

- Tests cover Windows drive prefixes and backslash separators without relying on the host operating system.
- Ignore matching excludes the intended path and does not exclude a similarly prefixed sibling.
- Relative-link tests handle path separators and parent-directory traversal deterministically.
- Existing POSIX path tests continue to pass.
- `npm run check` passes.

## Hints

- Prefer `path.win32` for constructing and comparing Windows-form paths in a cross-platform test.
- Keep platform-specific behavior isolated in a small helper if normalization is required.
- Do not skip tests based on the host operating system.
