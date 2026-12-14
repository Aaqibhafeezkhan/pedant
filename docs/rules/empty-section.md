# empty-section

Find headings with no content before the next peer or parent heading.

## Rationale

Empty headings imply missing guidance and make document structure misleading.

## Bad example

```md
## Deployment\n## Verification
```

## Good example

```md
## Deployment\nDescribe the deployment steps here.\n## Verification
```

## Default severity

warn
