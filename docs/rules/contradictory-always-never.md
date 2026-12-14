# contradictory-always-never

Find list items that pair an always instruction with a conflicting never instruction.

## Rationale

Opposite absolute directions for the same action leave agents without a reliable decision.

## Bad example

```md
- Always run the formatter.\n- Never run the formatter.
```

## Good example

```md
- Always run the formatter before committing.\n- Never commit generated secrets.
```

## Default severity

error
