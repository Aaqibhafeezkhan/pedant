# Pedant contributor instructions

## Setup

- Use Node.js 20 or newer. Node 22 is selected by `.nvmrc`.
- Run `npm ci` after cloning.
- Run `npm run check` before opening a pull request.

## Repository map

- `src/document.ts` builds the Markdown document model.
- `src/types.ts` defines rules and diagnostics.
- `src/rules/` has one file per rule; the index is generated.
- `src/cli.ts` implements commands and exit codes.
- `test/` contains the regression suite.
- `scripts/` contains generators and convention checks.
- `docs/` contains contributor and maintainer guidance.

## Add a rule

- Find or propose a focused issue before implementation.
- Run `npm run new-rule -- rule-id` with a kebab-case identifier.
- Implement the matcher and failing and passing test cases.
- Regenerate rule docs and the index with `npm run gen:rules-index` and `npm run gen:rule-docs`.
- Run `npm run check` and review the full diff.

## Conventions

- Keep the runtime dependency-free and use Node.js built-ins.
- Use strict TypeScript and ESM imports with `.js` extensions.
- Do not add code comments, emoji, unfinished-work markers or placeholder implementations.
- Keep each rule independently testable and document intent through names and tests.
- Sign off every Conventional Commit with `git commit -s`.
