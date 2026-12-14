# Architecture

Pedant separates Markdown parsing, rule evaluation, configuration and presentation. Rules receive the same immutable document view and return diagnostics rather than writing to files.

```text
CLI arguments
    |
    v
Config validation ----> severity and path settings
    |
    v
File discovery -------> explicit paths or default instruction files
    |
    v
Document parser ------> raw text, numbered lines, headings, lists, fences
    |
    v
Rule registry --------> twelve independent checks
    |
    v
Inline disable filter -> effective diagnostics
    |
    v
Text or JSON formatter -> exit status
```

The CLI owns filesystem access and exit codes. The exported library offers parsing, discovery, linting, configuration validation and formatting for programmatic use. Rule checks are synchronous and deterministic; the relative-link rule reads the filesystem only to verify local targets. Fenced code content is excluded by default, except for secret detection.
