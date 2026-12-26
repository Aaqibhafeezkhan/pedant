# max-nesting-depth

Warn when a list item exceeds the configured nesting depth.

## Rationale

Deeply nested instructions are harder to scan and can obscure which action belongs to which step.

## Bad example

```md
- Step
  - Detail
    - Subdetail
      - Excessive nesting
```

## Good example

```md
- Step
  - Detail
    - Subdetail
```

## Default severity

warn
