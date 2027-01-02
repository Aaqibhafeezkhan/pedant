# table-row-width

Detect pipe tables whose separator or body rows have a different cell count from the header.

## Rationale

A pipe table with inconsistent row widths renders wrongly or breaks the table, so every row should have the same number of cells as its header.

## Bad example

```md
| Name | Value |
| --- |
| alpha | one |
```

## Good example

```md
| Name  | Value |
| ----- | ----- |
| alpha | one   |
```

## Default severity

warn
