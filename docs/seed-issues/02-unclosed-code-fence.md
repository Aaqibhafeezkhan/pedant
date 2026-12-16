title: Detect unclosed Markdown code fences
labels: rule, good first issue, difficulty: easy

## Context

An opening Markdown fence without a matching closing fence makes the rest of an instruction document render as code. Report the opening line so an author can restore the intended document structure.

## What to do

- Add the `unclosed-code-fence` rule in its own rule file.
- Inspect the code-block ranges produced by `parseDocument` and identify ranges that reach end of file without a matching closing delimiter.
- Support both backtick and tilde fences and require the closing delimiter to use the opening character with at least the opening length.
- Report one diagnostic at the opening fence line.
- Add table-driven tests for closed, unclosed, mismatched and longer closing fences, then regenerate the rule index and documentation.

## Files you will touch

- `src/rules/unclosed-code-fence.ts`
- `test/rules/unclosed-code-fence.test.ts`
- `src/document.ts` and `test/document.test.ts` only if the existing range data is insufficient to distinguish a closing delimiter from end of file
- Generated rule registry and documentation

## Acceptance criteria

- An unclosed backtick or tilde fence is reported at its opening line.
- A correctly closed fence is accepted, including a closing delimiter longer than the opener.
- A tilde fence does not close a backtick fence, and a shorter closing delimiter does not close a longer opener.
- The rule does not report content inside valid fenced blocks.
- Generated files are current and `npm run check` passes.

## Hints

- `CodeBlockRange` records one-based start and end lines.
- The closing delimiter is included in a closed range; an unclosed range runs to the end of the document.
- Keep the rule independent from other heading and list checks.
