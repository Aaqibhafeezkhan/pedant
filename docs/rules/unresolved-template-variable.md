# unresolved-template-variable

Find unresolved template variables and authoring placeholders.

## Rationale

Unresolved placeholders leave instructions incomplete or ambiguous for the agent reading them.

## Bad example

```md
Use account {{name}} and paste [INSERT endpoint].
```

## Good example

```md
Use account customer_name and paste the approved endpoint.
```

## Default severity

error
