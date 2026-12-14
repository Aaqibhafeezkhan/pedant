# duplicate-instruction

Detect repeated list instructions.

## Rationale

Duplicate directions add noise and can make it harder to identify distinct requirements.

## Bad example

```md
- Save the report.\n- Save the report!
```

## Good example

```md
- Save the report.\n- Share the report with the reviewer.
```

## Default severity

warn
