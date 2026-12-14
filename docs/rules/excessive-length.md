# excessive-length

Warn when a document exceeds the estimated token budget.

## Rationale

Very long instruction files consume context and can hide the most important guidance.

## Bad example

```md
A document with more than 4,000 estimated tokens.
```

## Good example

```md
A focused document within the configured token budget.
```

## Default severity

warn
