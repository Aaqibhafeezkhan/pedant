# Frequently asked questions

## What does pedant check?

pedant is a deterministic Markdown and prose quality gate. It checks project documentation against the built in rules and any rules configured in `pedant.config.json`, then reports findings with file locations.

## How do I run it for the first time?

Until the first npm publication, build pedant from a source checkout and use `node dist/cli.js` in place of `pedant` in the examples below. After publication, run the installed `pedant` command from the project root:

```bash
pedant check
```

Add `--format json` when another tool needs to read the results:

```bash
pedant check --format json
```

## How do I create a configuration file?

Run the init command in the project root:

```bash
pedant init
```

This creates `pedant.config.json`. Edit it to choose the rules, severities and paths that fit your project.

## Why did pedant report a finding I disagree with?

First check whether the rule is enabled and how it is configured in `pedant.config.json`. You can adjust the rule severity, narrow the paths it applies to, or disable it for files where it does not fit. If the finding looks like a bug, open an issue with a small Markdown sample, your configuration and the exact command you ran.

## Can I run pedant in CI?

Yes. Run the check command in your CI job and use `--format json` if you want to store or process the findings. Pin the pedant version in CI so a new release does not change results without a deliberate update.

## Where should I ask for help?

See SUPPORT.md for the support channels and the details to include in a report. For security vulnerabilities, follow SECURITY.md instead of opening a public issue.
