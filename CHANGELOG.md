# Changelog

All notable changes to Pedant are documented here. This project follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and Semantic Versioning.

## [Unreleased]

### Added

- Initial public repository foundation and contributor guidance.
- Opt-in `undefined-term` rule that detects uppercase acronyms used without a nearby definition.
- Per-path rule severity overrides through the optional `overrides` configuration key.
- Explicit JSON-map placeholder fixes for recognized unresolved template variables, excluding fenced code blocks.
- SARIF 2.1.0 output from the CLI and TypeScript library.
- Nested configuration inheritance through relative `extends` paths.
- A three-source MIT-licensed instruction fixture corpus with offline regression tests.
- A repository quality workflow triggered by pushes to `main` and manual dispatch.

### Fixed

- YAML frontmatter at the start of a file is no longer read as headings, list items or code fences.

## [0.1.0] - 2026-12-14

### Added

- CLI and TypeScript library for linting AI agent instruction files.
- Twelve initial rules, configuration validation and inline rule disabling.
- Contributor generators, tests, documentation and examples.
