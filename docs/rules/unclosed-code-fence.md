# unclosed-code-fence

Detect Markdown code fences that reach end of file without a closing delimiter.

## Rationale

An unclosed code fence causes the rest of the instruction document to render as code.

## Bad example

````md
```bash\nnpm test

```
````

## Good example

```md
`bash\nnpm test\n`
```

## Default severity

warn
