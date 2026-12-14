# Writing a rule

This walkthrough adds a rule that rejects list items beginning with a polite filler phrase. The rule is an example for contributors and is not part of the twelve shipped rules.

## 1. Start from an issue

Choose the seeded `no-polite-filler` issue and read its scope and acceptance criteria. Confirm no one is already implementing it before starting.

## 2. Generate the files

```sh
npm run new-rule -- no-polite-filler
```

The generator validates the kebab-case id, creates `src/rules/no-polite-filler.ts`, creates `test/rules/no-polite-filler.test.ts`, and regenerates the alphabetical registry and rule documentation. The generated matcher detects the concrete phrase `pedant-rule-example`, so the generated rule works immediately. Replace that demonstration condition with the behavior agreed in the issue.

## 3. Implement the behavior

Use `doc.listItems` and skip any item for which `doc.isInCodeBlock(item.line)` is true. A rule should return diagnostics with its own id, line and column. Keep the message actionable and avoid echoing sensitive input.

For this example, test a list item that begins with `please` as a failing case, and test a direct imperative such as `Run the tests.` as a passing case. Add cases for capitalization, punctuation, indentation and fenced examples.

## 4. Regenerate and validate

```sh
npm run gen:rules-index
npm run gen:rule-docs
npx vitest run test/rules/no-polite-filler.test.ts
npm run check
```

The generated rule page is derived from the rule metadata. Edit the rule's metadata rather than hand-editing generated docs.

## 5. Review and open a pull request

```sh
git status --short
git diff --check
git add src/rules/no-polite-filler.ts test/rules/no-polite-filler.test.ts src/rules/index.ts docs/rules
git commit -s -m "feat(rules): detect polite filler instructions"
git push -u origin HEAD
```

Open a pull request that links the issue with `Closes #number`. Explain the behavior, tests and documentation changes. Make sure every commit carries your own DCO sign-off. A maintainer will review the rule's false-positive risk, edge cases, diagnostic text, tests and generated outputs.
