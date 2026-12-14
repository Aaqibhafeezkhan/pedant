# broken-relative-link

Find Markdown links to relative paths that do not exist.

## Rationale

Broken local links prevent readers from following related instructions and examples.

## Bad example

```md
[Deployment guide](docs/deploymnt.md)
```

## Good example

```md
[Deployment guide](docs/deployment.md)
```

## Default severity

error
