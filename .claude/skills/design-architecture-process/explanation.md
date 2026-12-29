# Design rationale

## The technology boundary

The app contains the business logic and nothing else. People, databases, remote systems and test runners stay outside it. Adapters translate between their technology and the neutral requests at the ports. With this boundary in place, the same logic runs under a test with fakes and in production with real adapters. A new technology, such as a mobile app, costs one new adapter and no change to the app.

## Direction of dependencies

The actor that starts a conversation has to know the one it calls. On the left, the driving adapter knows the driving port and calls it. On the right, the app knows the driven port and calls it, and the driven adapter supplies it. Both arrows point toward the app. The app depends on no adapter. The diagram shows this direction before any code exists, with driving actors on the left and driven actors on the right.

## Scope of the design

The driving ports are the API of the app: what each actor can ask. They come from the requirements, and the design can settle them up front. The operations of a driven port come from what the business logic needs, and that logic doesn't exist yet. A name is enough for each driven port at this stage. Its required interface grows while the logic takes shape.

## Port count and intention

Use-case modeling can split actors finely, and an architecture can split ports finely too. Each split adds complexity faster than it adds value. A design that starts from one port for each primary and secondary actor avoids that cost. Each later split needs a reason.

That reason is an intention. A driving port serves one goal or a set of related goals, often under one set of permissions. The car driver and the parking inspector come to the app for different things and hold different rights. They get different ports. A sales manager who sometimes does a clerk's job uses the clerk's port for that job. The manager's own port then contains only the requests that a clerk can't make. Each port ends up with one set of permissions.

A driven port takes its intention from what the app does with the actor. The app needs information from it or sends information to it. With a device, the app works its controls. Some intentions come up in most apps, such as getting information from a repository or notifying someone. Each of these gives a port a first name until the design finds a better one. Other intentions exist, and a port for one of them gets its own name.

## The default Interactor

A port with only a real adapter needs its technology running to be tested, such as a browser or a payment provider. A default Interactor removes that need. A `Japa` test drives a driving port directly. An in-memory fake answers for a driven port. With both in place, the app runs alone, fast and the same way each time. Each rule of the business logic gets a test that depends on no technology.

## Abstract classes as ports

TypeScript erases interfaces when it compiles. Nothing is left at runtime for a container to look up. An abstract class stays after compilation. The AdonisJS container uses it as the token to inject a port. A Provider binds the token to the class that supplies it, and a test can swap that class for a fake. The abstract class also states the contract, like an interface.

## Identity at the port

Signing in depends on technology, such as a session cookie or a token. The driving adapter does this work. The app receives the result as a plain ID, so a test can call an operation as any actor without signing in. Treating the record of another actor as not found keeps the port from revealing that the record exists.

## Exceptions in the contract

An operation that describes only its success leaves its failures to guesswork. Each exception and its case complete the contract of the port. Tests can target each case. The real adapter learns what each failure means for its actor. A refused card, say, becomes a message on a page.

## Ports and use cases

Each part of a hexagon has a name in use cases. A driving actor is a primary actor. The app is the system under design. A driven actor is a secondary actor.

Each call on a port is a use case, most often below the level of a user goal. It adds one piece of information or answers one question. A user-goal use case covers one business transaction, which can take a few calls. A summary use case can involve several people and several ports. It shows the flow over time and doesn't map to one port.

The app acts like any other actor toward the driven side. To meet its own goals, it calls driven actors through driven ports.
