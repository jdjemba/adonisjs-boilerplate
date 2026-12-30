# Storage ports wrap the database

The Flow docs and our first port rules said to query Lucid models directly, with no port in between. We chose the opposite: each concept that the app stores gets a storage port, such as `ForStoringUsers`. Its adapter in `app/adapters/driven/` contains all the Lucid code. Services don't import Lucid code, and every external system, the database included, follows the same port and adapter pattern.

## Consequences

- A storage port can take and return the Lucid model. Sign-in, the model hooks and the transformers all need the model, so a plain type would only add a copy.
- Storage ports have no in-memory fake. Tests run on the real test database through the Lucid adapter, as the Flow docs advise. A fake would need its own copy of each model hook, such as the one that hashes passwords. That copy drifts from the hook over time.
- Storage ports don't count toward the usual limit of seven or eight driven ports.
