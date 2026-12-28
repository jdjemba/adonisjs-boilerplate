# Database connections

The app uses PostgreSQL. For the local database setup, see [Install](../../README.md#install).

To switch, install the driver you need. Add its entry to `connections` in `config/database.ts` and set `connection` to the new key. Add the fields for your driver to `start/env.ts` and set their values in `.env`.

## Use the `pg` driver

The project already includes `pg`. To install it in another app, run this command.

```sh
pnpm add pg
```

```ts
pg: {
  client: 'pg',
  connection: {
    host: env.get('DB_HOST'),
    port: env.get('DB_PORT'),
    user: env.get('DB_USER'),
    password: env.get('DB_PASSWORD'),
    database: env.get('DB_DATABASE'),
  },
  migrations: {
    naturalSort: true,
    paths: ['database/migrations'],
  },
  schemaGeneration: {
    enabled: true,
    rulesPaths: ['./database/schema_rules.js'],
  },
  debug: app.inDev,
},
```

## Use the `mysql2` driver

For MySQL and MariaDB, run this command.

```sh
pnpm add mysql2
```

```ts
mysql: {
  client: 'mysql2',
  connection: {
    host: env.get('DB_HOST'),
    port: env.get('DB_PORT'),
    user: env.get('DB_USER'),
    password: env.get('DB_PASSWORD'),
    database: env.get('DB_DATABASE'),
  },
  migrations: {
    naturalSort: true,
    paths: ['database/migrations'],
  },
  schemaGeneration: {
    enabled: true,
    rulesPaths: ['./database/schema_rules.js'],
  },
  debug: app.inDev,
},
```

## Use the `tedious` driver

For SQL Server, run this command.

```sh
pnpm add tedious
```

```ts
mssql: {
  client: 'mssql',
  connection: {
    server: env.get('DB_HOST'),
    port: env.get('DB_PORT'),
    user: env.get('DB_USER'),
    password: env.get('DB_PASSWORD'),
    database: env.get('DB_DATABASE'),
  },
  migrations: {
    naturalSort: true,
    paths: ['database/migrations'],
  },
  schemaGeneration: {
    enabled: true,
    rulesPaths: ['./database/schema_rules.js'],
  },
  debug: app.inDev,
},
```

## Use the `@libsql/sqlite3` driver

For a local libSQL file, run this command. Set `DB_DATABASE` to the name of a file in `tmp`.

```sh
pnpm add @libsql/sqlite3
```

```ts
libsql: {
  client: 'libsql',
  connection: {
    filename: app.tmpPath(env.get('DB_DATABASE')),
  },
  useNullAsDefault: true,
  migrations: {
    naturalSort: true,
    paths: ['database/migrations'],
  },
  schemaGeneration: {
    enabled: true,
    rulesPaths: ['./database/schema_rules.js'],
  },
  debug: app.inDev,
},
```
