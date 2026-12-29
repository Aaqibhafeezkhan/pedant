# pedant

**English** · [हिन्दी](README.hi.md)

A zero-runtime-dependency CLI and TypeScript library that lints AI agent instruction files and prompts.

Pedant finds unfinished placeholders, contradictory or vague directions, structural problems and accidental secrets in Markdown instructions. It can run in a terminal or be embedded as a TypeScript library. Its contributor workflow generates the rule registry and documentation so first-time contributors can focus on one rule at a time.

## Installation

After the package is published to npm, install the CLI globally:

```sh
npm install -g pedant
pedant check
```

Until the first npm publication, build and run Pedant from a source checkout:

```sh
git clone https://github.com/Aaqibhafeezkhan/pedant.git
cd pedant
npm ci
npm run build
node dist/cli.js check examples/AGENTS.bad.md
```

## Quickstart

Run Pedant against the intentionally problematic example:

```sh
node dist/cli.js check examples/AGENTS.bad.md
```

Example output:

```text
examples/AGENTS.bad.md:1:1 warn empty-section Section "Intentionally problematic instructions" has no content.
examples/AGENTS.bad.md:1:1 warn excessive-length Document is approximately 4321 tokens; limit is 4000.
examples/AGENTS.bad.md:1:1 warn missing-title Document has no level-one heading.
examples/AGENTS.bad.md:3:1 warn empty-section Section "Empty section" has no content.
examples/AGENTS.bad.md:7:1 warn heading-skip-level Heading level 4 skips a level after line 5.
examples/AGENTS.bad.md:10:1 error contradictory-always-never Conflicts with the always instruction on line 9.
examples/AGENTS.bad.md:12:1 warn duplicate-instruction Duplicate instruction first listed on line 11.
examples/AGENTS.bad.md:13:17 warn vague-instruction Instruction contains vague phrase "if possible".
examples/AGENTS.bad.md:14:12 warn vague-instruction Instruction contains vague phrase "as needed".
examples/AGENTS.bad.md:16:5 error unresolved-template-variable Unresolved template variable or placeholder.
examples/AGENTS.bad.md:16:15 error unresolved-template-variable Unresolved template variable or placeholder.
examples/AGENTS.bad.md:16:27 error unresolved-template-variable Unresolved template variable or placeholder.
examples/AGENTS.bad.md:16:46 error unresolved-template-variable Unresolved template variable or placeholder.
examples/AGENTS.bad.md:18:1 error hardcoded-secret Possible hardcoded secret detected; value hidden.
examples/AGENTS.bad.md:20:1 warn leftover-todo Unfinished work marker TODO remains.
examples/AGENTS.bad.md:22:32 warn shouting-overuse Document uses 15 uppercase words; limit is 8.
examples/AGENTS.bad.md:24:1 error broken-relative-link Relative link target "missing-guide.md" does not exist.
7 error(s), 10 warning(s)
```

### JSON output

Pass `--format json` (or call `formatJson(results)` from the library) to emit an array of `FileResult` objects (`path` and `diagnostics`). Each `Diagnostic` includes:

- `ruleId`: identifier of the rule that fired.
- `severity`: `"error"` or `"warn"`.
- `message`: human-readable description of the finding.
- `line`, `column`: 1-based location in the file.
- `suggestion` _(optional)_: suggested fix text when a rule provides one.
- `docUrl` _(optional on `Diagnostic`)_: URL to the rule's documentation page. `formatJson()` populates `docUrl` with the rule's `docs/rules/<ruleId>.md` link when omitted while preserving any explicit `docUrl` already set on the diagnostic.

`formatText()` output is unchanged. `formatSarif()` emits SARIF 2.1.0 with rule descriptors and 1-based source locations for SARIF-aware CI and code-scanning tools.

```json
[
  {
    "path": "examples/AGENTS.bad.md",
    "diagnostics": [
      {
        "ruleId": "missing-title",
        "severity": "warn",
        "message": "Document has no level-one heading.",
        "line": 1,
        "column": 1,
        "docUrl": "https://github.com/Aaqibhafeezkhan/pedant/blob/main/docs/rules/missing-title.md"
      }
    ]
  }
]
```

## Configuration

Create `pedant.config.json` with `pedant init`, then customize rule severity and path selection:

```json
{
  "rules": {
    "hardcoded-secret": "error",
    "vague-instruction": "warn",
    "missing-title": "off"
  },
  "include": ["AGENTS.md", "prompts"],
  "ignore": ["vendor", "generated"],
  "overrides": [
    {
      "paths": ["docs", "prompts/review.prompt.md"],
      "rules": { "excessive-length": "off" }
    },
    {
      "paths": ["docs/api"],
      "rules": { "missing-title": "error" }
    }
  ]
}
```

`overrides` is optional. Each entry lists literal relative paths (no glob patterns) and rule severities that apply only to those files. A path matches the file with that exact path and every file inside it when it names a directory. Matching overrides are applied in array order after the global `rules` map, so a later override takes precedence over an earlier one for the same rule. Overrides never affect files whose paths they do not match.

## Safe placeholder fixes

Use an explicit JSON map to replace unresolved template placeholders:

~~~json
{
  "{{customer_name}}": "Northwind",
  "[INSERT API host]": "api.example.com"
}
~~~

~~~sh
node dist/cli.js check --fix replacements.json --format json AGENTS.md
~~~

Only exact placeholders recognized by the unresolved-template-variable rule are eligible. Fenced code blocks are left untouched. Pedant does not infer values; placeholders absent from the map remain in the file and are reported by the check after replacements. Changed files are written through a temporary file in the same directory and atomically renamed, with the original permission bits preserved. The check still returns its normal error or warning exit code.

Select SARIF output with --format sarif:

~~~sh
node dist/cli.js check --format sarif AGENTS.md > results.sarif
~~~

## Configuration inheritance

A configuration file may extend another configuration with an extends path. The path is resolved relative to the file that declares it, so nested configuration files can extend their own parent files. Child rule values override inherited values. include and ignore arrays replace their inherited arrays only when the child declares them; otherwise they are inherited. Rule overrides accumulate in order, with child overrides taking precedence over matching parent overrides.

## Rules

- [unresolved-template-variable](docs/rules/unresolved-template-variable.md)
- [duplicate-instruction](docs/rules/duplicate-instruction.md)
- [empty-section](docs/rules/empty-section.md)
- [excessive-length](docs/rules/excessive-length.md)
- [shouting-overuse](docs/rules/shouting-overuse.md)
- [contradictory-always-never](docs/rules/contradictory-always-never.md)
- [vague-instruction](docs/rules/vague-instruction.md)
- [hardcoded-secret](docs/rules/hardcoded-secret.md)
- [missing-title](docs/rules/missing-title.md)
- [heading-skip-level](docs/rules/heading-skip-level.md)
- [leftover-todo](docs/rules/leftover-todo.md)
- [broken-relative-link](docs/rules/broken-relative-link.md)
- [duplicate-heading](docs/rules/duplicate-heading.md)
- [inconsistent-list-markers](docs/rules/inconsistent-list-markers.md)
- [max-nesting-depth](docs/rules/max-nesting-depth.md)
- [missing-output-format-hint](docs/rules/missing-output-format-hint.md)
- [no-polite-filler](docs/rules/no-polite-filler.md)
- [unclosed-code-fence](docs/rules/unclosed-code-fence.md)
- [undefined-term](docs/rules/undefined-term.md)

The `undefined-term` rule is opt-in (`off` by default): enable it with `"undefined-term": "warn"` or `"error"` in `pedant.config.json`. It reports the first use of an uppercase acronym (two or more letters, optionally plural) that has no definition on or before that line in the same document. Definitions are recognised as `Full Term (ACR)`, `ACR (Full Term)` or `ACR: Full Term` at the start of a paragraph or list item. The rule ignores fenced code blocks, inline code, URLs, link targets, HTML comments, tokens joined to paths, file names, digits, underscores or hyphens, common all-caps words (`ALL`, `AND`, `ANY`, `ARE`, `AS`, `AT`, `BE`, `BUT`, `BY`, `CAN`, `DO`, `FOR`, `FROM`, `IF`, `IN`, `INTO`, `IS`, `IT`, `NO`, `NOT`, `OF`, `ON`, `OR`, `SO`, `THE`, `TO`, `UP`, `USE`, `WE`, `YES`) and common technical acronyms (`AI`, `API`, `CI`, `CLI`, `CPU`, `CSS`, `CSV`, `DNS`, `DOM`, `ESM`, `EU`, `FAQ`, `GPU`, `HTML`, `HTTP`, `HTTPS`, `ID`, `IDE`, `IP`, `JS`, `JSON`, `JWT`, `OK`, `OS`, `PDF`, `PR`, `RAM`, `REST`, `SDK`, `SQL`, `SSL`, `SVG`, `TCP`, `TLS`, `TS`, `TTL`, `UI`, `URI`, `URL`, `US`, `USB`, `UTC`, `UTF`, `UX`, `XML`, `YAML`).

## Contribute

Find work in the live, open and unassigned contributor queues:

- [Good first issues](https://github.com/Aaqibhafeezkhan/pedant/issues?q=is%3Aissue+is%3Aopen+no%3Aassignee+label%3A%22good+first+issue%22)
- [Help wanted](https://github.com/Aaqibhafeezkhan/pedant/issues?q=is%3Aissue+is%3Aopen+no%3Aassignee+label%3A%22help+wanted%22)
- [All open unassigned issues](https://github.com/Aaqibhafeezkhan/pedant/issues?q=is%3Aissue+is%3Aopen+no%3Aassignee)

1. Run `npm run new-rule -- rule-id` or edit an existing rule.
2. Run `npm run check` and review the complete diff.
3. Open a pull request using the [contribution guide](CONTRIBUTING.md) and [rule-writing walkthrough](docs/writing-a-rule.md).

## Project status

The source code is at version 0.1.0. npm publication and the first GitHub release are manual maintainer steps and are not performed by this repository. Before publishing, the maintainer must confirm that the `pedant` package name is available to them. Until then, use the source-checkout setup above. The twelve initial rules, CLI, library, contributor tooling and local `npm run check` quality gate are included. Community issue drafts are available under `docs/seed-issues/`.

## License

MIT. Copyright 2026 Aaqibhafeez Khan.
