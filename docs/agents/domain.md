# Domain Docs

Skills read these domain docs before they explore the code.

## Before exploring, read these

- **`GLOSSARY.md`** at the repo root, or
- **`GLOSSARY-MAP.md`** at the repo root if it exists: it points at one `GLOSSARY.md` per context. Read each one relevant to the topic.
- **`docs/adr/`**: read ADRs that touch the area you're about to work in. In multi-context repos, also check `src/<context>/docs/adr/` for context-scoped decisions.

If any of these files don't exist, go on and say nothing. Don't suggest creating them. The `/domain-modeling` skill (through `/grill-with-docs` and `/improve-codebase-architecture`) writes them when a term or a decision gets settled.

## File structure

This repo has one context:

```
/
├── GLOSSARY.md
├── docs/adr/
│   ├── 0001-event-sourced-orders.md
│   └── 0002-postgres-for-write-model.md
└── src/
```

A repo with many contexts has a `GLOSSARY-MAP.md` at the root:

```
/
├── GLOSSARY-MAP.md
├── docs/adr/                          ← system-wide decisions
└── src/
    ├── ordering/
    │   ├── GLOSSARY.md
    │   └── docs/adr/                  ← context-specific decisions
    └── billing/
        ├── GLOSSARY.md
        └── docs/adr/
```

## Use the glossary's vocabulary

When your output names a domain concept (in an issue title, a refactor proposal, a hypothesis, a test name), use the term as defined in `GLOSSARY.md`. Don't drift to synonyms the glossary explicitly avoids.

A missing term means one of two things. You may be making up words the project doesn't use, so think again. Or the glossary has a real gap, so note it for `/domain-modeling`.

## Flag ADR conflicts

If your output goes against an ADR, say so out loud. Don't override it in silence:

> _Contradicts ADR-0007 (event-sourced orders). Reopen it because…_
