# Maintainer setup

Complete these one-time repository settings by hand:

1. Enable GitHub Discussions and add a short welcome topic.
2. Enable private vulnerability reporting in the repository Security settings.
3. Install the DCO GitHub app for the repository.
4. Protect `main` by requiring pull requests, DCO sign-off and linear history. Do not require a workflow or status check.
5. Set repository topics such as `ai-agents`, `markdown`, `linting`, `prompt-engineering`, `typescript` and `cli`.
6. Create or update repository labels from `.github/labels.json`:

   ```sh
   bash scripts/sync-labels.sh
   ```

7. Create the initial contributor issues from the drafts:

   ```sh
   bash scripts/seed-issues.sh
   ```

## Manual release process

1. Confirm the `pedant` package name is available to publish under the maintainer's npm account. If it is unavailable, choose an available name and update `package.json`, the lockfile and installation documentation before proceeding.
2. Run `npm run check` locally and confirm it exits successfully.
3. Authenticate to npm from the maintainer's local environment.
4. Publish the package with `npm publish --access public`.
5. Create the corresponding GitHub release manually and use the relevant notes from `CHANGELOG.md`.

Never store npm publishing credentials in the repository or in GitHub secrets. Releases are performed manually from the maintainer's local environment.
