# inconsistent-list-markers

Detect unordered lists that change marker within one contiguous sequence.

## Rationale

Mixing hyphens, asterisks and plus signs in the same list makes its formatting inconsistent.

## Bad example

```md
- Install dependencies

* Run the tests
```

## Good example

```md
- Install dependencies
- Run the tests
```

## Default severity

warn
