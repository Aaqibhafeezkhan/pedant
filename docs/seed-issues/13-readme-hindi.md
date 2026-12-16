title: Translate the README into Hindi
labels: docs, good first issue, difficulty: easy

## Context

A Hindi translation can make the project easier to understand for contributors who prefer Hindi. Keep the English README authoritative and add a separate translation so neither language becomes harder to maintain.

## What to do

- Add `README.hi.md` with a clear Hindi translation of the current README.
- Preserve all command examples, package names, rule ids, file paths and URLs exactly.
- Translate installation, quickstart, configuration, rule descriptions, contribution steps, project status and license information.
- Check that every relative link in the Hindi document resolves to the same target as its English counterpart.
- Keep the translation natural and ask a fluent Hindi reader to review wording before publication.

## Files you will touch

- `README.hi.md`
- `README.md` only if a small language link is needed

## Acceptance criteria

- Every main section in the English README has a matching Hindi section.
- Commands, code blocks, rule ids and links remain executable and unchanged.
- The translation does not add project claims or features absent from the English README.
- A fluent Hindi reviewer has checked the text.
- `npm run check` passes.

## Hints

- Keep technical identifiers in English where translating them would change their meaning.
- Recheck the translated file whenever the English README changes.
- Use Pedant locally to ensure the new Markdown document has no broken relative links or unfinished placeholders.
