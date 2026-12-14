# Integration recipes

## GitHub Actions

Run Pedant on every pull request with the package pinned by your project's lock file:

```yaml
name: instruction-lint
on: [pull_request]
jobs:
  pedant:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 22
          cache: npm
      - run: npm ci
      - run: npx pedant check --format text
```

For a project that installs Pedant as a development tool, `npx pedant check` uses the local version from the lock file.

## Pre-commit

Add the following command to a pre-commit hook after installing Pedant as a development dependency:

```sh
npx pedant check AGENTS.md CLAUDE.md
```

A non-zero exit code blocks the commit when an error is found. Set `--max-warnings 0` to also block warnings.

## Machine-readable output

```sh
npx pedant check --format json > pedant-results.json
```

The JSON output is an array containing one result per input file and its diagnostics.
