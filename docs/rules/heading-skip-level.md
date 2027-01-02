# heading-skip-level

Detect heading hierarchy jumps greater than one level.

## Rationale

Skipped heading levels make the document outline harder to navigate.

## Bad example

```md
# Setup

### Install
```

## Good example

```md
# Setup

## Install
```

## Default severity

warn
