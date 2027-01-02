# duplicate-heading

Detect headings that repeat earlier heading text.

## Rationale

Repeated section names make long instruction documents harder to scan and can hide duplicated content.

## Bad example

```md
## Deployment

### deployment!
```

## Good example

```md
## Deployment

### Rollback
```

## Default severity

warn
