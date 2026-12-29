# Reference: hexagonal design

## Vocabulary

The design document uses these terms with these meanings.

- **App**: the software inside the boundary. It contains all the business logic and refers to no technology. Databases, networks, people, other apps and adapters stay outside it.
- **Actor**: anything with behavior, whether hardware, software, a person or an organization.
- **Driving actor**: an actor that starts a conversation with the app and wakes it from its quiet state. Also called a primary actor.
- **Driven actor**: an actor that the app starts a conversation with. Also called a secondary actor. One actor can be driving in one situation and driven in another.
- **Port**: an interface that the app defines for a conversation with an actor, for one intention. Its name describes that intention.
- **Provided interface**: the services that the app offers. Each driving Interactor calls it, and the app supplies it. A **driving port** has one or more provided interfaces.
- **Required interface**: the services that the app needs. The app calls it, and each driven Interactor supplies it. A **driven port** has one or more required interfaces.
- **Adapter**: the code that translates between the technology of an actor and the neutral requests at a port. A **driving adapter** connects a driving actor to a driving port, and a **driven adapter** connects a driven actor to a driven port.
- **Interactor**: the piece of software that talks to the port directly. It's the adapter when the actor needs one, and the actor itself when it doesn't.
- **Default Interactor**: the Interactor that tests the app alone.
- **Real adapter**: the adapter that runs in production.
- **Controller action**: an AdonisJS controller method. It's a driving adapter when it connects a driving actor to a driving port.
- **Provider**: an AdonisJS class outside the app that registers dependencies with the container. It binds the abstract class of each port to the class that supplies it.

## The design document

Path: `docs/architecture/<app-name>.md`, with the name of the app in kebab-case.

Sections, in this order:

| Section           | Content                                                                                   |
| ----------------- | ----------------------------------------------------------------------------------------- |
| Terms             | Each word of the requirements with more than one possible meaning, and the meaning used   |
| Actors            | Table: actor, side, technology                                                            |
| Ports             | Table: actor, purpose, port                                                               |
| Adapters          | Table: port, default Interactor, real adapter                                             |
| The whole picture | The Mermaid diagram                                                                       |
| Driving ports     | For each driving port, the sequence and the operations, then the provided interface      |
| Shared types      | The types and exceptions that more than one driving port uses                             |
| Open questions    | Each question for the user, with the assumption that the design uses until the answer    |

## Ports

### Count

- Starting count: one port for each actor.
- Driving ports: at least two in most apps.
- Driven ports: at most seven or eight in most apps, about one for each external system.

### Intention

A driving port serves one goal or a set of related goals, most often with one set of permissions. Actors with different intentions or permissions have separate ports. A sales clerk has “for selling” and a sales manager has “for managing sales.” The manager uses the port of the clerk for clerk tasks.

A driven port serves one intention of the app toward its actor. Kinds of intention, with their first names:

| Intention of the app                          | First name              |
| --------------------------------------------- | ----------------------- |
| Get information from an actor that answers    | for getting X info      |
| Send information to an actor that only receives | for notifying X       |
| Work the controls of a device                 | for controlling X       |

A better name replaces a first name once one comes up.

### Names

- In the document: “for doing something,” in lowercase.
- In code: the same words in PascalCase, as an abstract class (`ForParkingCars`). TypeScript erases interfaces at runtime, while an abstract class stays for the AdonisJS container to inject.

## Adapters in AdonisJS

| Side    | Default Interactor                              | Typical real adapters                                    |
| ------- | ----------------------------------------------- | -------------------------------------------------------- |
| Driving | `Japa` test that calls the port, with no adapter | Controller action with its Inertia React page, Ace command |
| Driven  | Test double, most often an in-memory fake       | Lucid query, file reader, HTTP client for a remote system |

### Wiring

- A Provider binds each driven port to its driven adapter with `container.bind`, in its `register` method.
- The same Provider binds each driving port to the class of the app that supplies it.
- A test replaces a driven adapter with its fake through `container.swap`.

## Diagram

The diagram is one Mermaid `flowchart LR`.

| Element                         | Mermaid shape          | Place                                  |
| ------------------------------- | ---------------------- | -------------------------------------- |
| App                             | `subgraph`             | Center                                 |
| Port                            | `{{"for doing A"}}`    | Inside the app subgraph                |
| Driving actor                   | `(["Actor"])`          | Left                                   |
| Driven actor or its technology  | `[("Actor")]`          | Right                                  |
| Adapter or default Interactor   | `["Name"]`             | Between its actor and its port         |

- Arrows go from the side that starts the conversation: actor to adapter to port on the left, port to adapter to actor on the right.
- A default Interactor is next to the real adapter of its port.
- A technology that several actors share, such as one database, is one node.
- Each driven port has one invisible link (`~~~`) from a driving port. A driving port can have several. These links keep driving ports on the left and driven ports on the right.
- An adapter has the same name in the table and in the diagram.

### Template

```mermaid
flowchart LR
  subgraph app["App name"]
    ForDoingA{{"for doing A"}}
    ForDoingB{{"for doing B"}}
    ForDoingA ~~~ ForDoingB
  end
  DrivingActor(["Driving actor"]) --> DrivingAdapter["Driving adapter"] --> ForDoingA
  DrivingTests["Japa tests"] --> ForDoingA
  ForDoingB --> DrivenAdapter["Driven adapter"] --> DrivenActor[("Driven actor")]
  ForDoingB --> DrivenFake["In-memory fake"]
```

## Provided interfaces

- **Sequence**: one line for each turn, `A:` for the actor and `P:` for the port.
- **Operation**: one call on the port. It answers one question or adds one piece of information.
- **Class**: an abstract TypeScript class named after the port, with one abstract method for each operation.
- **Doc comment of an operation**: what the operation does with its input and what it returns. It also lists each exception that it throws, with its case.
- **Data type**: a plain type, with a doc comment on its fields.
- **Exception**: a class of the app that extends `Error`, with a doc comment that says when the app throws it.
- **Current time**: a driven port, `ForGettingTime`, when two or more operations need it. A clock argument when one operation needs it.

### Example

```ts
export abstract class ForCheckingCars {
  /**
   * Returns true when the car has no active permit for the rate.
   *
   * Throws UnknownRateError when no rate has the given name.
   */
  abstract illegallyParkedCar(carPlate: string, rateName: string): Promise<boolean>
}

/** No rate has the given name. */
export class UnknownRateError extends Error {}
```
