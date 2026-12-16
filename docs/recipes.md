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
