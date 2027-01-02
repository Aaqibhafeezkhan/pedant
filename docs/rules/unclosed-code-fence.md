# unclosed-code-fence

Detect Markdown code fences that reach end of file without a closing delimiter.

## Rationale

An unclosed code fence causes the rest of the instruction document to render as code.

## Bad example

````md
```bash
npm test
```
````

## Good example

````md
```bash
npm test
```
````

```

## Default severity

warn
```
