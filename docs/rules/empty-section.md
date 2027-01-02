# empty-section

Find headings with no content before the next peer or parent heading.

## Rationale

Empty headings imply missing guidance and make document structure misleading.

## Bad example

```md
## Deployment

## Verification
```

## Good example

```md
## Deployment

Describe the deployment steps here.

## Verification
```

## Default severity

warn
