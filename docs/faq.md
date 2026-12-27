# Frequently asked questions

## What does pedant check?

pedant lints AI instruction files such as `AGENTS.md`, `CLAUDE.md`, `GEMINI.md`, `.cursorrules` and Copilot instructions. It reports problems such as unresolved template variables, duplicate or contradictory instructions, empty sections, broken relative links, leftover TODO markers and hardcoded secrets. Each rule is documented under [`docs/rules/`](rules/).

## How do I run it today?

The source code is at version 0.1.0 and npm publication is still a manual maintainer step, so use the source checkout setup in the [README](../README.md) rather than assuming a published package. From a checkout, run the CLI with Node.js:

```bash
node dist/cli.js AGENTS.md
```

Run `node dist/cli.js --help` for the commands and flags in your checkout.

## Which files does it discover?

Point pedant at a file or directory. In a directory it looks for the known instruction file names, and it skips directories such as `node_modules`, `.git` and `dist`. Use the `include` and `ignore` settings in `pedant.config.json` when your project keeps instruction files somewhere else.

## How do I change a rule severity?

Create `pedant.config.json` with `pedant init`, then set each rule to `error`, `warn` or `off`. The [configuration guide](configuration.md) explains the format. Keeping `hardcoded-secret` at `error` is a sensible default.

## Can I use it in continuous integration?

Yes. Run the CLI over the instruction files in your repository and let the exit status fail the job when error level findings are present. The [examples](examples.md) and the usage guide show the output format, which includes the file, line, column, severity and rule identifier for each finding.

## A finding looks wrong. What should I do?

Read the rule page under [`docs/rules/`](rules/) and the [troubleshooting guide](troubleshooting.md) first. If the result still looks incorrect, open an issue with a small instruction file that reproduces it, the rule identifier, the pedant version or commit and your `pedant.config.json` with any secrets removed. For general help, see [SUPPORT.md](../SUPPORT.md).

## Does pedant rewrite my instruction files?

pedant reports findings so that a person can decide how to fix the wording. Review each suggestion in context, especially for rules about duplicate, vague or contradictory instructions, where the right fix depends on what the instruction is meant to say.
