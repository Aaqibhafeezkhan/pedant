# Maintainer setup

Complete these one-time repository settings by hand:

1. Enable GitHub Discussions and add a short welcome topic.
2. Enable private vulnerability reporting in the repository Security settings.
3. Install the DCO GitHub app for the repository.
4. Protect `main` by requiring pull requests, DCO sign-off and linear history. Do not require a workflow or status check: the quality workflow is intentionally configured for pushes to main and manual dispatch only, not pull-request events.
5. Set repository topics such as `ai-agents`, `markdown`, `linting`, `prompt-engineering`, `typescript` and `cli`.
6. Create or update repository labels from `.github/labels.json`:

   ```sh
   bash scripts/sync-labels.sh
   ```

7. Do not run scripts/seed-issues.sh for the existing #11–23 set: those drafts have already been published. Before preparing a future batch, compare every draft with the live issue queue to avoid duplicates.

## Manual release process

1. Confirm the `pedant` package name is available to publish under the maintainer's npm account. If it is unavailable, choose an available name and update `package.json`, the lockfile and installation documentation before proceeding.
2. Run `npm run check` locally and confirm it exits successfully.
3. Authenticate to npm from the maintainer's local environment.
4. Publish the package with `npm publish --access public`.
5. Create the corresponding GitHub release manually and use the relevant notes from `CHANGELOG.md`.

Never store npm publishing credentials in the repository or in GitHub secrets. Releases are performed manually from the maintainer's local environment.

## Repository quality workflow

The .github/workflows/check.yml workflow runs the full npm run check suite after a push to main and can also be started manually with workflow_dispatch. It does not run on pull requests. Keep this workflow lightweight: no dependency bots, automated publishing, release automation or secrets.

## Release-readiness boundary

Repository code and documentation can be prepared in a pull request, but the following tasks require maintainer account or local-machine access and must be verified separately before declaring the first release ready:

- Confirm the npm package name is available to the publishing maintainer.
- Run npm ci and npm run check in a clean checkout using the supported Node.js version.
- Enable GitHub Discussions, publish a welcome topic, enable private vulnerability reporting, install the DCO GitHub App, configure main branch protection, and set repository topics.
- Authenticate to npm locally, publish the package manually, then create the matching GitHub release manually.

Do not record any of these account-level or release actions as complete based only on a source-code change. Never store npm credentials in the repository or GitHub Actions.
