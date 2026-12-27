# Troubleshooting

Use this guide when pedant does not run as expected or when a report is hard to interpret.

## Check the basics first

1. Confirm that Node.js 20 or later is installed with `node --version`.
2. Run pedant from the repository root so that it can find the project files it expects.
3. Try `pedant --help` to confirm that the installed version supports the options you plan to use.

## The command exits with code 1

Exit code 1 means pedant reported at least one error, or more warnings than `--max-warnings` allows. Review the findings in the report. Use `pedant check --max-warnings 0` in CI if warnings should fail the job.

## The command exits with code 2

Exit code 2 means that pedant could not complete the run. Re-run the command without redirecting its output so that the full error message stays visible. Check the target path, file permissions, and configuration file syntax before opening an issue.

## A finding looks incorrect

Save the smallest example that reproduces the finding. Note the file path, the rule name, and the exact command you ran. A JSON report from `pedant check --format json` is easier to attach to a bug report than a screenshot.

## CI output is hard to read

Use `--format json` when another tool will process the results. The supported formats are `text` and `json`. Keep the plain text format for local runs where a person reads the output directly.

## Still stuck

Search existing issues before opening a new one. Include your pedant version, Node.js version, operating system, the command you ran, and a minimal reproduction.
