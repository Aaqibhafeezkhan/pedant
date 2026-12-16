title: Build a permissively licensed instruction fixture corpus
labels: docs, help wanted, difficulty: medium

## Context

A small corpus of real instruction files can reveal false positives that synthetic examples miss. Add a few public fixtures only when their licenses permit redistribution and their source can be attributed clearly.

## What to do

- Identify at least three public `AGENTS.md` or equivalent instruction files with a permissive license that allows redistribution.
- Record each source URL, repository, license identifier and retrieval date in a fixture index.
- Include only the minimum excerpts needed to exercise Pedant; avoid copying secrets, personal data or unrelated repository content.
- Preserve license notices where required and keep each fixture's origin traceable.
- Add tests that run the existing linter against the fixtures and document any expected findings without suppressing real issues.

## Files you will touch

- `test/fixtures/real-world/` for the selected fixtures
- `test/fixtures/README.md` for source and license attribution
- `test/` for corpus regression tests

## Acceptance criteria

- At least three fixtures are included and each has a verifiable permissive license.
- Every fixture has a source URL, license identifier and retrieval date.
- No fixture is included when redistribution rights are unclear.
- The fixture tests are deterministic and do not access the network.
- No credentials, personal data or unrelated large sections are copied.
- `npm run check` passes.

## Hints

- Prefer short files with explicit repository-level license terms.
- Do not infer that a repository license covers files copied from a third party.
- Keep attribution beside the corpus so future maintainers can audit permissions.
