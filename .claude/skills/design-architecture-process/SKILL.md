---
name: design-architecture-process
description: "Design the hexagonal (ports and adapters) architecture of an app before you build it: actors, ports, adapters, and the operations of each driving port. Use when the user asks for a hexagon or a ports and adapters design, or wants the API of an app before its business logic."
---

# How to design the architecture of an app

This guide shows you how to design the hexagonal architecture of an app, down to the provided interfaces of its driving ports. The result is one design document. Driven ports keep only their names in it.

The steps can loop. When a later step reveals an actor or a port, add it to each earlier section of the document that lists it.

## Additional resources

- [reference.md](reference.md) defines the terms and the sections of the document, with the conventions that each step links to. Read it before step 1.
- [tutorial.md](tutorial.md) designs one app from start to finish. Read it when you want a worked design.
- [explanation.md](explanation.md) gives the reason behind each rule. Read it when the user asks why, or when a step seems wrong for the case.

## Before step 1

1. Read the requirements.
2. Ask the user the questions whose answers change the set of actors or ports, such as who sells, who buys and the goal of each. Wait for the answers.
3. For each other gap, choose an assumption and write it under open questions.
4. For a complete product, design the features that the requirements list. Write the others under open questions, such as refunds or an admin area.
5. If the user gave the app no name, pick a short one and write it under open questions.

## 1. Identify actors

1. List each actor that the requirements name or imply, such as a payment system for online sales.
2. Give each actor the name of its role. If one technology plays two roles, list two actors: one database that stores permits and rates is a permit storage and a rate provider.
3. Give each actor a side: driving when it starts the conversation, driven when the app starts it. If it does both, such as a payment system that calls back, put it on both sides.

Done when each actor that the requirements name or imply has a side. Driven actors that are still unknown are fine: they appear when you build the business logic.

## 2. Identify ports

1. Give each actor one port.
2. For a driving actor, ask what it comes to the app for. The answer is the name of its port.
3. For a driven actor, ask what the app does with it, whatever its technology. Pick the matching kind of intention in [Ports](reference.md#ports).
4. If two actors share a port but differ in intention or permissions, split the port. Split for no other reason.
5. Write each name in the form of [Names](reference.md#names).
6. If the count falls far outside [Count](reference.md#count), look at the actors again.

Done when each actor connects to its own port inside the app, and each port has one intention and a name that starts with *for*.

## 3. Add adapters

1. Give each port a default Interactor and a real adapter, from [Adapters in AdonisJS](reference.md#adapters-in-adonisjs).
2. If the requirements call for another technology, such as a REST API for a mobile app, add an adapter for it.

Done when each port has a default Interactor and a real adapter.

## 4. Draw the whole picture

Draw one Mermaid diagram, with the rules and the template of [Diagram](reference.md#diagram).

Done when the diagram shows each port, each actor or its shared technology, each default Interactor and each real adapter from steps 1 to 3.

## 5. Define the driving ports

For each driving port:

1. Write the sequence of interactions between the actor and the port.
2. List the operations that the sequence needs.
3. Write the provided interface, its data types and its exceptions, following [Provided interfaces](reference.md#provided-interfaces).
4. If two or more operations need the current time, add the driven port `ForGettingTime` to steps 1 to 4.

Done when each driving port has its sequence and its list of operations. Each type and each exception in its provided interface has a definition.
