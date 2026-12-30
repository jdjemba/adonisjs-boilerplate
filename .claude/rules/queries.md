---
paths:
  - 'app/adapters/driven/**/*.ts'
  - 'app/models/**/*.ts'
---

# Queries

Read rows through a model finder or through `Model.query()`. Write rows through a model instance.

## Where Lucid code lives

- Call Lucid (`Model.query()`, `save()`, `create()`, `db`) only in `app/adapters/driven/`. Services and controllers call a storage port, and its adapter queries the database. See `ports.md`.
- Keep scopes and hooks on the model in `app/models/`.

## Reads

- When one finder returns what you need, call it: `find`, `findOrFail`, `findBy`, `findByOrFail` or `findManyBy`.
- For any other read, use the model query builder: `Model.query()`. This covers order, limits, joins, scopes, preloads and filters that depend on input.
- Do not call `Model.all()`. Use `Model.query().orderBy(...)`.
- Read `.flow/docs/query-builder.md` for the methods. Lucid documents every method in its [guide to the model query builder](https://lucid.adonisjs.com/docs/model-query-builder).

## Writes

- Write through the instance: `Model.create(...)`, or `merge(...)` then `save()`. Each write then runs the model hooks, such as the hook that hashes a password.
- Do not run a bulk `update` or `delete` through `Model.query()` on a model that has a hook. The bulk call skips the hook. When you must skip it, write `// flow-allow queries.md: <reason>` above the call.

## The `db` builder

- Use `db.from(table)` only when the result can't be a model, such as a report across tables or a join that returns columns from many tables.
- A test may use `db.from(table)` to write a row without the model hooks, such as a row with an outdated password hash.
