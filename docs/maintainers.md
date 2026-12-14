# Maintainer setup

The repository is ready for use after the owner completes these one-time GitHub and npm settings.

1. Enable GitHub Discussions and add a short welcome topic.
2. Enable private vulnerability reporting in the repository Security settings.
3. Install the DCO GitHub app for the repository.
4. Protect `main`: require pull requests, require the `ci` workflow, require DCO sign-off, and require linear history.
5. Set repository topics such as `ai-agents`, `markdown`, `linting`, `prompt-engineering`, `typescript` and `cli`.
6. Add the labels in `.github/labels.json`:

   ```sh
   bash scripts/sync-labels.sh
   ```

7. Create the initial contributor issues from the drafts:

   ```sh
   bash scripts/seed-issues.sh
   ```

8. Add the `NPM_TOKEN` repository Actions secret for publishing.
9. Confirm the npm package name is available and configure trusted publishing/provenance for this repository.
10. Publish a signed-off version tag only after the release workflow and changelog entry have been reviewed.
