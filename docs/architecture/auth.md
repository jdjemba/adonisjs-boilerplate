# The hexagonal design of Auth

This document describes how people create an account, sign in and sign out, as the code does it today. It goes down to the provided interfaces of the ports.

## Terms

- **Account**: the record of a person who can sign in. It holds an email, a password hash and optional first and last names. Lucid stores it in the `users` table, and the `User` model reads it.
- **Visitor**: a person with no account, who comes to create one.
- **Member**: a person with an account, who comes to sign in.
- **Sign in**: the app checks an email and a password and returns the `User`. The driving adapter then opens the session.
- **Sign out**: the driving adapter closes the session. The app takes no part, so no port has an operation for it.
- **Email**: the validators lowercase each email before the app stores it or looks it up.

## Actors

| Actor        | Side    | Technology           |
| ------------ | ------- | -------------------- |
| Visitor      | Driving | Browser              |
| Member       | Driving | Browser              |
| User storage | Driven  | SQLite through Lucid |

The app hashes no password itself. A `beforeSave` hook on `User` hashes the password whenever it changes, with the AdonisJS hash service.

## Ports

| Actor            | Purpose                                                  | Port                |
| ---------------- | -------------------------------------------------------- | ------------------- |
| Visitor, Member  | The visitor creates an account, the member proves who they're | for doing something |
| User storage     | The app stores and finds users                           | for storing users   |

## Adapters

| Port                | Default Interactor                    | Real adapter                                  |
| ------------------- | ------------------------------------- | --------------------------------------------- |
| for doing something | `Japa` browser tests                  | NewAccountController, SessionController, pages |
| for storing users   | `LucidUserRepository` on the test database | `LucidUserRepository`                    |

`SessionController.destroy` closes the session and doesn't call a port. `AuthService` supplies `ForDoingSomething`. `AppProvider` binds `ForDoingSomething` to `AuthService` and `ForStoringUsers` to `LucidUserRepository`.

The Vine validators lowercase the email and check that no account has it. They also check the password confirmation and that the password has 8 to 64 characters. `AuthService` leaves all these checks to them.

The ports live in `app/ports/`, the service in `app/services/` and the adapter in `app/adapters/driven/`. The tests in `tests/browser/auth/` use the real test database through the Lucid adapter, with no fake.

## The whole picture

We draw everything on one page, [auth.html](auth.html). Each port has its own row.

## Driving port

### for doing something

The visitor (A) and the port (P) talk like this:

```text
A: Gives an email, a password and, if they like, a first and a last name
P: Stores the account and returns the User
```

After the port returns the `User`, `NewAccountController` signs the visitor in.

The member (A) and the port (P) talk like this:

```text
A: Gives an email and a password
P: Returns the User they prove, or null
```

When the port returns null, `SessionController` throws `errors.E_INVALID_CREDENTIALS` from `@adonisjs/auth`. The error flashes its message and redirects back to the form. When the port returns a `User`, the controller opens the session.

```ts
export abstract class ForDoingSomething {
  abstract signUp(user: {
    firstName: string | null
    lastName: string | null
    email: string
    password: string
  }): Promise<User>

  abstract validateCredentials(email: string, password: string): Promise<User | null>
}
```

`validateCredentials` does three things beyond the check:

- When no account has the email, it still hashes the password. An unknown email then takes as long as a wrong password.
- When the stored hash uses outdated settings, it calls `updatePassword` with the clear-text password, and the model hook stores a fresh hash.
- It returns null for a wrong email and for a wrong password alike, so the message doesn't say which one is wrong.

## Driven port

### for storing users

This storage port takes and returns the `User` model. `docs/adr/0001-database-behind-driven-ports.md` explains why.

```ts
export abstract class ForStoringUsers {
  /** Return all the users stored in the repository */
  abstract findAllUsers(): Promise<User[]>

  /** Return the user with this email, or null if no user has it. */
  abstract findUserByEmail(email: string): Promise<User | null>

  /** Store a new user. */
  abstract saveUser(user: {
    firstName: string | null
    lastName: string | null
    email: string
    password: string
  }): Promise<User>

  /** Set a new password for this user. Pass it in clear text. */
  abstract updatePassword(user: User, password: string): Promise<void>
}
```

Both `saveUser` and `updatePassword` take the password in clear text. The `beforeSave` hook on `User` hashes it, so the adapter must write through the model and never through a bulk query. See `.claude/rules/queries.md`.

## Open questions

| Question | What the code does today |
| -------- | ------------------------ |
| Should the driving port get a name that says its goal? | The name stays `ForDoingSomething`. |
| Should visitors and members use two driving ports? | One port serves both, because they share one set of permissions. |
| Can a deleted account sign in? | Yes. `findUserByEmail` doesn't look at `deletedAt`. |
| Does this design leave out email verification and password reset? | Yes. Each needs a later design with a port for notifying members. |
| Does it leave out sign-in limits and an admin area for the `ADMIN` role? | Yes. Each needs a later design. |
