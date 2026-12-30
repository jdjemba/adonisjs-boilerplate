---
paths:
  - 'app/ports/**/*.ts'
---

# Ports

A port is a conversation between an external actor and the app, held for one intention. Name the port after that intention.

## Naming a driven port

Start with one of these names. Replace it when you find a better one.

| The app needs to                        | Start with                | Example                                                            |
| --------------------------------------- | ------------------------- | ------------------------------------------------------------------ |
| Get information from an external system | `for_getting_<info>`      | `for_getting_tax_rates.ts`, `ForGettingTaxRates`                   |
| Tell someone something                  | `for_notifying_<actors>`  | `for_notifying_customers.ts`, `ForNotifyingCustomers`              |
| Make an external system act             | `for_controlling_<thing>` | `for_controlling_parcel_lockers.ts`, `ForControllingParcelLockers` |

- A better name says why the app has the conversation. `ForCollectingPayments` is better than `ForControllingPayments`.
- Leave out technologies and vendors (avoid `ForCallingStripe` or `ForRunningAi`).
- Existing ports already have better names. Do not rename them to match the table.

## Driving ports

- Name it after the actor's goal: `ForShopping`, not `ForCustomers` or `ForWebRequests`.
- Group related goals that share one intention and one set of permissions.
- Split when actors have different intentions or permissions. Customers and staff never share a port.
- The same actor through another channel, such as web and bot, uses the same port.
- Until a second channel needs it, keep the conversation as its own plain service in `app/services/`.
- A port does not enforce permissions. Pass who is acting, such as `customerId`, and check in the service that they may do it.

## How many ports

Start coarse. Do not split one port per use case. The numbers below are signs to check, not limits.

- **Driving:** one conversation per primary actor or permission boundary, such as shopping (visitor, customer) and running the shop (manager, admin). Expect at least two. A conversation kept as a plain service counts, so do not add an abstract class just to reach two.
- **Driven:** one per external system, such as the payment provider (`ForCollectingPayments`) or the messaging service (`ForMessagingPeople`). More than seven or eight is unusual: check for ports split too finely or made for a domain concept.
- **Database:** make one storage port for each concept that the app stores, such as `ForStoringUsers` or `ForStoringOrders`. Do not count storage ports in the seven or eight above. `docs/adr/0001-database-behind-driven-ports.md` gives the reason.

## Writing a port

- Before you add a port, check whether an existing one already covers the same external system and purpose.
- Make a driven port for a real external system, not for a domain concept.
  - Yes: external services such as payment gateways, third-party APIs, or messaging providers.
  - Yes, as a storage port: the database. Its adapter in `app/adapters/driven/` holds the Lucid code. See `queries.md`.
  - Not needed: email and file storage. Use AdonisJS Mail and Drive directly with their built-in fakes.
  - No: calculating discounts or checking stock. Those are plain classes or methods in `app/services/`.
  - If the data comes from an external system, such as a warehouse system, the port is for the conversation with that system. The rule that uses the data stays in the app.
- Write one abstract class per file, with abstract methods only. TypeScript erases interfaces, so AdonisJS cannot inject them.
- Import a port as a value, never with `import type`, in a class that uses `@inject()` and in a provider. AdonisJS fails with "Cannot inject" when you use `import type`. In a file that uses the port only as a type and has no decorator, ESLint asks for a type import, and that is fine.
- Name methods in business terms. Take and return plain values, with their types in `types/`. No Lucid models, transactions, HTTP types or vendor types.
- Do not import AdonisJS, Lucid, an adapter or a service.
- A storage port breaks the two rules above in one way: it can take and return a Lucid model, and import its type. Sign-in, the model hooks and the transformers all need the model.
- With each new driven port, add a fake in `tests/doubles/` (never import `tests/doubles/` from `app/` or `providers/`). A storage port has no fake: tests use the real test database through the Lucid adapter.
- Bind the port in `providers/app_provider.ts` when you build the real adapter.
