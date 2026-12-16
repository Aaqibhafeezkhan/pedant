# Roadmap

Near-term work is tracked in small, contributor-sized issue drafts under `docs/seed-issues/`.

## Near term

- Add focused rule coverage for polite filler, unclosed fences, duplicate headings, inconsistent list markers, excessive nesting and missing output-format hints.
- Add Windows path regression cases and improve portable path handling.
- Support an optional `.pedantignore` file for repository-specific exclusions.
- Add SARIF 2.1.0 output for code-scanning ingestion.
- Explore a safe, opt-in fix for unresolved template variables.
- Add config inheritance with clear validation and deterministic precedence.
- Build a permissively licensed fixture corpus with source attribution and license checks.
- Translate the README into Hindi with review from fluent contributors.

## Not planned

- No network calls from the linter.
- No LLM calls inside the linter.
- No runtime dependencies.
- No GitHub Actions integration.
