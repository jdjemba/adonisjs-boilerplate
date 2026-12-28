---
paths:
  - 'app/transformers/**/*.ts'
---

# Transformers

Map `appId` to `id` on each Lucid model. Keep raw DB keys out of responses.

## Identifiers

- When `this.resource` is a Lucid model with `appId` (such as `User`), return `id: this.resource.appId`.
- Exclude `'id'` and `'appId'` from `this.pick(...)` on a Lucid model. The integer `id` column is for database joins and auth sessions only.
- When `this.resource` is a plain type from `types/`, its `id` is already the `ULID` string, so `this.pick(this.resource, ['id', ...])` is safe.
- Apply the same rule to every `for<Purpose>()` variant and nested object.
- Always build the output from an explicit whitelist. Never return `this.resource.serialize()` or `this.resource.toJSON()`.

## Example

```ts
export default class UserTransformer extends BaseTransformer<User> {
  toObject() {
    return {
      id: this.resource.appId,
      ...this.pick(this.resource, ['firstName', 'lastName', 'email', 'initials']),
    }
  }
}
```
