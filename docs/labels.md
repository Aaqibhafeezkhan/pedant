# Issue labels

The source of truth for repository labels is `.github/labels.json`. Run `bash scripts/sync-labels.sh` with the GitHub CLI authenticated to the target repository to create or update them.

| Label                | Purpose                                          |
| -------------------- | ------------------------------------------------ |
| `bug`                | Something is not working as expected.            |
| `feature`            | A product capability or user-facing improvement. |
| `rule`               | A lint rule or rule enhancement.                 |
| `chore`              | Maintenance and engineering infrastructure.      |
| `docs`               | Documentation and learning resources.            |
| `good first issue`   | A focused task for a first contribution.         |
| `help wanted`        | Maintainer help is welcome.                      |
| `difficulty: easy`   | Can be completed in one sitting.                 |
| `difficulty: medium` | Requires several coordinated changes.            |
| `difficulty: hard`   | Requires deeper design and implementation.       |
