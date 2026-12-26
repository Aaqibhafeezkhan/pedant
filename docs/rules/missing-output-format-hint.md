# missing-output-format-hint

Detect requests for structured output that omit a concrete format.

## Rationale

A structured-output request is ambiguous when the instruction does not name the representation the caller expects.

## Bad example

```md
- Return structured output.
```

## Good example

```md
- Return structured output as JSON.
```

## Default severity

warn
