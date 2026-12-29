# Integration recipes

## Local use

The npm installation commands below apply after Pedant has been published to npm. Until then, use the source checkout steps in the [README](../README.md).

Install Pedant globally when you want the command available in every repository:

```sh
npm install -g pedant
pedant check --format text
```

Install it as a development tool when a repository should pin its own version:

```sh
npm install --save-dev pedant
npx pedant check --format text
```

## Pre-commit

Add the following command to the pre-commit hook used by your repository:

```sh
npx pedant check AGENTS.md CLAUDE.md --max-warnings 0
```

The command exits non-zero when it finds an error or warning, so the hook can stop a commit that introduces an instruction-file problem. Remove paths that do not exist in your repository or replace them with the files you want to validate.

## Machine-readable output

```sh
npx pedant check --format json > pedant-results.json
```

The JSON output is an array containing one result per input file and its diagnostics.

## Explicit placeholder fixes

Create a JSON object whose keys are exact unresolved-template placeholders and whose values are the replacements:

~~~json
{
  "{{service_name}}": "payments-api"
}
~~~

Run the check with --fix map.json. Pedant updates only recognized placeholders outside fenced code blocks. It does not guess replacements; unmatched placeholders remain and are reported after the file is checked again. The update is written atomically.

## SARIF output

Use pedant check --format sarif to emit SARIF 2.1.0, including tool rule descriptors, result severity, file URI and 1-based line and column. Redirect the output to a .sarif file for CI or code-scanning ingestion.

## Extending configuration

Set extends to a relative config-file path. Each inherited path is resolved from the config file that contains it. Nested inheritance is supported and cycles are rejected with the path chain. Child rule values override parent values; child include or ignore arrays replace the parent array only when explicitly supplied; otherwise those arrays inherit. Overrides are inherited in order and child entries take precedence when they match the same file and rule.
