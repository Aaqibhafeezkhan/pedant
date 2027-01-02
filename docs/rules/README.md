# Rule catalog

| Rule                                                              | Default severity | Summary                                                                                      |
| ----------------------------------------------------------------- | ---------------- | -------------------------------------------------------------------------------------------- |
| [broken-relative-link](./broken-relative-link.md)                 | error            | Find Markdown links to relative paths that do not exist.                                     |
| [contradictory-always-never](./contradictory-always-never.md)     | error            | Find list items that pair an always instruction with a conflicting never instruction.        |
| [duplicate-heading](./duplicate-heading.md)                       | warn             | Detect headings that repeat earlier heading text.                                            |
| [duplicate-instruction](./duplicate-instruction.md)               | warn             | Detect repeated list instructions.                                                           |
| [empty-section](./empty-section.md)                               | warn             | Find headings with no content before the next peer or parent heading.                        |
| [excessive-length](./excessive-length.md)                         | warn             | Warn when a document exceeds the estimated token budget.                                     |
| [hardcoded-secret](./hardcoded-secret.md)                         | error            | Detect common credentials and private-key headers.                                           |
| [heading-skip-level](./heading-skip-level.md)                     | warn             | Detect heading hierarchy jumps greater than one level.                                       |
| [inconsistent-list-markers](./inconsistent-list-markers.md)       | warn             | Detect unordered lists that change marker within one contiguous sequence.                    |
| [leftover-todo](./leftover-todo.md)                               | warn             | Find unfinished work markers outside fenced code blocks.                                     |
| [max-nesting-depth](./max-nesting-depth.md)                       | warn             | Warn when a list item exceeds the configured nesting depth.                                  |
| [missing-output-format-hint](./missing-output-format-hint.md)     | warn             | Detect requests for structured output that omit a concrete format.                           |
| [missing-title](./missing-title.md)                               | warn             | Require a level-one document title.                                                          |
| [no-polite-filler](./no-polite-filler.md)                         | warn             | Detect list instructions that begin with polite filler words.                                |
| [shouting-overuse](./shouting-overuse.md)                         | warn             | Limit overuse of fully capitalized words.                                                    |
| [table-row-width](./table-row-width.md)                           | warn             | Detect pipe tables whose separator or body rows have a different cell count from the header. |
| [unclosed-code-fence](./unclosed-code-fence.md)                   | warn             | Detect Markdown code fences that reach end of file without a closing delimiter.              |
| [undefined-term](./undefined-term.md)                             | off              | Detect uppercase acronyms used without a nearby definition.                                  |
| [unresolved-template-variable](./unresolved-template-variable.md) | error            | Find unresolved template variables and authoring placeholders.                               |
| [vague-instruction](./vague-instruction.md)                       | warn             | Flag list instructions that rely on vague qualifier phrases.                                 |
