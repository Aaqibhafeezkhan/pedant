# Contributing to Pedant

Thank you for considering a contribution. Bug fixes, rules, tests, documentation and thoughtful reviews are welcome. You do not need prior open-source experience to start.

## Prerequisites

- Node.js 20 or newer. Node 22 is recommended and is selected by `.nvmrc`.
- npm 10 or newer.
- Git and a GitHub account.

## Setup in under five minutes

```sh
git clone https://github.com/Aaqibhafeezkhan/pedant.git
cd pedant
nvm use
npm ci
npm run check
```

## Repository map

- `src/document.ts` parses Markdown into the document model.
- `src/types.ts` defines rules and diagnostics.
- `src/rules/` contains one file per shipped rule; `index.ts` is generated.
- `src/cli.ts` implements the command line interface.
- `test/` contains rule, document, configuration, formatting and file-discovery tests; `scripts/self-check.mjs` exercises the built CLI commands.
- `scripts/` contains rule, documentation and contributor generators.
- `docs/` contains architecture, contributor and maintainer guidance.
- `examples/` contains self-lint fixtures.

## Add a rule

Pick a focused rule issue labelled `good first issue`, then run:

```sh
npm run new-rule -- no-polite-filler
```

Replace the generated matcher and examples with the behavior agreed in the issue. Add edge cases to the generated test, then regenerate and verify the registry and documentation:

```sh
npm run gen:rules-index
npm run gen:rule-docs
npm run check
```

See [the complete rule walkthrough](docs/writing-a-rule.md).

## Run a single test

```sh
npx vitest run test/rules/missing-title.test.ts
```

## Commit messages and sign-off

Use [Conventional Commits](https://www.conventionalcommits.org/), for example `feat(rules): detect empty sections`. Every commit must include a Developer Certificate of Origin sign-off. Use `git commit -s`; Git records a `Signed-off-by: Name <email>` trailer confirming that you have the right to submit the contribution under the project's license. Do not sign on behalf of another person.

The DCO 1.1 text is reproduced below:

```text
Developer Certificate of Origin
Version 1.1

Copyright (C) 2004, 2006 The Linux Foundation and its contributors.

Everyone is permitted to copy and distribute verbatim copies of this license document, but changing it is not allowed.

Developer's Certificate of Origin 1.1

By making a contribution to this project, I certify that:

(a) The contribution was created in whole or in part by me and I have the right to submit it under the open source license indicated in the file; or

(b) The contribution is based upon previous work that, to the best of my knowledge, is covered under an appropriate open source license and I have the right under that license to submit that work with modifications, whether created in whole or in part by me, under the same open source license (unless I am permitted to submit under a different license), as indicated in the file; or

(c) The contribution was provided directly to me by some other person who certified (a), (b) or (c) and I have not modified it.

(d) I understand and agree that this project and the contribution are public and that a record of the contribution (including all personal information I submit with it, including my sign-off) is maintained indefinitely and may be redistributed consistent with this project or the open source license(s) involved.
```

## Pull request process

1. Find an existing issue or open a focused issue before implementation.
2. Keep the pull request limited to one issue and include `Closes #number` when appropriate.
3. Add tests for the behavior and regenerate generated files.
4. Run `npm run check`, then review the complete diff.
5. Use a clear Conventional Commit subject and sign off every commit.
6. Explain the user-visible behavior and relevant trade-offs in the pull request.

## What reviewers check

Reviewers look for a clear problem statement, predictable behavior, focused changes, useful diagnostics, regression coverage, accessible examples, current generated output, no runtime dependencies, portable paths, and a valid DCO sign-off. Feedback is intended to help the change succeed, not to test a contributor's experience.

First-time contributors receive a first response within 5 days. If a week passes without a response, add a polite note to the pull request or ask in Discussions.

## Repository conventions

- No source-code comments: meaningful names and focused functions keep the implementation readable without duplicated explanations.
- No emoji or icon decoration: plain text keeps the project readable in terminals, code review and assistive technology.
- Zero runtime dependencies: installation stays small, predictable and auditable, and the tool runs with Node.js built-ins only.
