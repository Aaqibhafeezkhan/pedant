# hardcoded-secret

Detect common credentials and private-key headers.

## Rationale

Credentials committed to instruction files can be copied into logs, prompts, and public repositories.

## Bad example

```md
AKIAIOSFODNN7EXAMPLE
```

## Good example

```md
Use the approved secret manager reference instead of a credential value.
```

## Default severity

error
