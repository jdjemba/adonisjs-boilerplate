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
| The whole picture | A link to the diagram page                                                                |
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

A driven port serves one intention of the app toward its actor. The intention comes from one of these:

- the information the app needs from an actor that answers;
- the information the app sends to an actor that only receives, such as a pager;
- the controls the app works on a device.

Some kinds of driven port come up often. Each gives a port its first name.

| Kind                                  | First name         |
| ------------------------------------- | ------------------ |
| Get information from a repository     | for getting X info |
| Notify someone                        | for notifying X    |
| Control a device                      | for controlling X  |

These kinds are frequent, not a full list. A port with another intention gets a name for that intention. A store that the app writes to and reads from is a repository. A better name replaces a first name once one comes up, such as “for storing permits.”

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

The diagram is one HTML page with an inline SVG, at `docs/architecture/<app-name>.html`. It opens in a browser with no dependency.

### Layout

The `viewBox` is 1380 wide, with five columns from left to right.

| Column | Content                                          | x    | Width |
| ------ | ------------------------------------------------ | ---- | ----- |
| 1      | Driving actors                                   | 20   | 170   |
| 2      | Driving adapters, each with its default Interactor | 230  | 240   |
| 3      | The app hexagon                                  | 510  | 360   |
| 4      | Driven adapters, each with its default Interactor  | 910  | 240   |
| 5      | Driven actors                                    | 1190 | 170   |

- Inside the hexagon, driving ports start at x 520 and driven ports at x 700. Each port is 160 wide.
- Each port has its own row on its side, in the order of the Ports table. Move the ports of a shared technology to adjacent rows. Number the rows of a side from 0. Row k has its center at y = 110 + 130 × k.
- A port and its actor are 44 high, centered on the row. The real adapter starts at 50 above the center, and its default Interactor at 6 below it. Both are 44 high.
- The hexagon ends at y = E, 110 below the center of the last row. Its six corners are `690,20 870,70 870,E-50 690,E 510,E-50 510,70`. The `viewBox` is E + 20 high.
- Each box takes one class: `actor`, `adapter`, `default`, `port` or `hex`. A default Interactor has a dashed border.
- Arrows go from the side that starts the conversation: actor to adapter to port on the left, port to adapter to actor on the right. Each default Interactor has an arrow to its port on the left, and from its port on the right.
- A technology that several actors share, such as one database, is one actor box, centered between the rows of its ports.
- An actor box shows the name of the actor from the Actors table. The box of a shared technology shows the name of that technology.
- An adapter has the same name in the table and in the diagram.
- Colors come from the custom properties of the template. Each property sets a light and a dark value with `light-dark()`, and a system color in forced colors mode. The page then follows the theme of the reader.
- Shapes, not colors, tell the boxes apart: a rounded box for an actor and a dashed border for a default Interactor.
- The `svg` has `role="img"` and a `title` with the name of the app. A `figcaption` points to the tables of the document, which give the same content as text.
- A label fits on one line up to 22 characters in a port, 24 in an actor box and 34 in an adapter. Split a longer label into two lines with two `tspan` elements:

```html
<text x="600" y="110"><tspan x="600" dy="-7">for getting</tspan><tspan x="600" dy="14">recommendations</tspan></text>
```

### Template

One driving port and one driven port, both in row 0. [bluezone.html](bluezone.html) applies the layout to more rows.

```html
<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>App name: the whole picture</title>
<meta name="color-scheme" content="light dark">
<style>
  :root {
    color-scheme: light dark;
    --page: light-dark(#ffffff, #0d1117);
    --text: light-dark(#1f2328, #e6edf3);
    --line: light-dark(#57606a, #8b949e);
    --app-fill: light-dark(#eef4fb, #16263a);
    --app-line: light-dark(#4a78a8, #6ea8e0);
    --actor-fill: light-dark(#fdf3e1, #3a2a10);
    --actor-line: light-dark(#b07d2b, #d9a654);
  }
  @media (forced-colors: active) {
    :root {
      --page: Canvas;
      --text: CanvasText;
      --line: CanvasText;
      --app-fill: Canvas;
      --app-line: CanvasText;
      --actor-fill: Canvas;
      --actor-line: CanvasText;
    }
  }
  body { margin: 24px; background: var(--page); color: var(--text); font-family: system-ui, sans-serif; }
  figure { margin: 0; }
  figcaption { margin-top: 12px; font-size: 14px; }
  svg { max-width: 100%; height: auto; font-size: 12px; }
  text { text-anchor: middle; dominant-baseline: middle; fill: var(--text); }
  .hex { fill: var(--app-fill); stroke: var(--app-line); stroke-width: 2; }
  .app-name { font-size: 15px; font-weight: 600; }
  .port { fill: var(--page); stroke: var(--app-line); stroke-width: 1.5; }
  .actor { fill: var(--actor-fill); stroke: var(--actor-line); stroke-width: 1.5; }
  .adapter { fill: var(--page); stroke: var(--line); stroke-width: 1.5; }
  .default { fill: var(--page); stroke: var(--line); stroke-width: 1.5; stroke-dasharray: 5 3; }
  .arrow { stroke: var(--line); stroke-width: 1.5; marker-end: url(#head); }
  .head { fill: var(--line); }
</style>
</head>
<body>
<figure>
<svg viewBox="0 0 1380 240" role="img">
  <title>App name: the whole picture</title>
  <defs>
    <marker id="head" viewBox="0 0 10 10" refX="10" refY="5" markerWidth="8" markerHeight="8" orient="auto">
      <path class="head" d="M0,0 L10,5 L0,10 z" />
    </marker>
  </defs>

  <!-- App -->
  <polygon class="hex" points="690,20 870,70 870,170 690,220 510,170 510,70" />
  <text class="app-name" x="690" y="55">App name</text>

  <!-- Driving port 0 (cy = 110) -->
  <rect class="port" x="520" y="88" width="160" height="44" rx="6" />
  <text x="600" y="110">for doing A</text>
  <rect class="actor" x="20" y="88" width="170" height="44" rx="22" />
  <text x="105" y="110">Driving actor</text>
  <rect class="adapter" x="230" y="60" width="240" height="44" />
  <text x="350" y="82">Driving adapter</text>
  <rect class="default" x="230" y="116" width="240" height="44" />
  <text x="350" y="138">Japa tests</text>
  <line class="arrow" x1="190" y1="110" x2="230" y2="82" />
  <line class="arrow" x1="470" y1="82" x2="520" y2="110" />
  <line class="arrow" x1="470" y1="138" x2="520" y2="110" />

  <!-- Driven port 0 (cy = 110) -->
  <rect class="port" x="700" y="88" width="160" height="44" rx="6" />
  <text x="780" y="110">for doing B</text>
  <rect class="adapter" x="910" y="60" width="240" height="44" />
  <text x="1030" y="82">Driven adapter</text>
  <rect class="default" x="910" y="116" width="240" height="44" />
  <text x="1030" y="138">In-memory fake</text>
  <rect class="actor" x="1190" y="88" width="170" height="44" rx="22" />
  <text x="1275" y="110">Driven actor</text>
  <line class="arrow" x1="860" y1="110" x2="910" y2="82" />
  <line class="arrow" x1="860" y1="110" x2="910" y2="138" />
  <line class="arrow" x1="1150" y1="82" x2="1190" y2="110" />
</svg>
<figcaption>The Actors, Ports and Adapters tables of the design document give the same content as text.</figcaption>
</figure>
</body>
</html>
```

## Provided interfaces

- **Sequence**: one line for each turn, `A:` for the actor and `P:` for the port.
- **Operation**: one call on the port. It answers one question or adds one piece of information.
- **Class**: an abstract TypeScript class named after the port, with one abstract method for each operation.
- **Doc comment of an operation**: what the operation does with its input and what it returns. It also lists each exception that it throws, with its case.
- **Data type**: a plain type, with a doc comment on its fields. Its fields hold strings, numbers, booleans, arrays, records or other plain types, and no class instance. Write a date and time as an ISO 8601 string.
- **Exception**: a class of the app that extends `Error`, with a doc comment that says when the app throws it.
- **Identity of the actor**: the driving adapter signs the actor in. An operation on the actor's own records takes the actor's ID as an argument. A record that belongs to another actor counts as not found.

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
