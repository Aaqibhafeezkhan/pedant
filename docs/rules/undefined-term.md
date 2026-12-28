# undefined-term

Detect uppercase acronyms used without a nearby definition.

## Rationale

Undefined acronyms make instructions ambiguous. This opt-in rule asks for a definition on or before the first use; it ignores common acronyms and words, fenced code blocks, inline code, links and HTML comments, and tokens joined to paths, file names, digits, underscores or hyphens.

## Bad example

```md
Use the RAG pipeline to answer questions.
```

## Good example

```md
Retrieval Augmented Generation (RAG) retrieves context; use the RAG pipeline to answer questions.
```

## Default severity

off
