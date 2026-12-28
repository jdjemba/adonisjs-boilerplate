# AdonisJS Best Practices

This file tracks high-level project best practices for AdonisJS applications.

It is meant to capture the non-negotiable rules we want an agent to follow when producing or reviewing app code.

Later, this file can be converted into a skill.

## Rules

- [ ] Aggregates that rely on database data must use model-relationship aggregate helpers. Do not continue without reading `models.md` and `model-relationships.md`.
- [ ] The moment a controller starts doing formatting, aggregation, renaming, or response reshaping, treat it as a non-negotiable red flag. That work must be carefully structured inside a transformer.
- [ ] Never define reusable types inside controllers, middleware, services, or other implementation files. Reusable types always live inside the project-root `types/` folder.
- [ ] Types must always live inside the `types` folder. No floating/inline types in the controllers, middleware, services, or other implementation files.
- [ ] Always check Ace CLI to available commands via `node ace list`. It contains commands for scaffolding new files, running tests and migrations, and so on.
