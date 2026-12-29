# Tutorial: design BlueZone

In this tutorial, we design the architecture of BlueZone from its requirements to the provided interfaces of its driving ports. At the end, we have the whole design document.

BlueZone sells parking permits for regulated areas of a city. Car drivers buy a permit that lasts until a chosen end time. Parking inspectors check whether a parked car has an active permit.

## Terms

First, we write down the words of the requirements that could mean more than one thing.

- **Rate**: the price for each hour and the time rules of one regulated area. Its name is the name of the area.
- **Permit**: the right to park one car in the area of one rate, from its start until its end.

## 1. Actors

Now we list each actor and give it a side. Notice that the clock is an actor too: the requirements imply it, since a permit ends at a set time.

| Actor             | Side    | Technology       |
| ----------------- | ------- | ---------------- |
| Car driver        | Driving | Person           |
| Parking inspector | Driving | Person           |
| Rate provider     | Driven  | Rate files       |
| Permit storage    | Driven  | Database         |
| Payment system    | Driven  | Remote system    |
| Clock             | Driven  | System clock     |

## 2. Ports

Next, we give each actor one port and name it after its intention.

| Actor             | Purpose                          | Port                |
| ----------------- | -------------------------------- | ------------------- |
| Car driver        | The driver parks a car           | for parking cars    |
| Parking inspector | The inspector checks a car       | for checking cars   |
| Rate provider     | The app gets the rate of an area | for obtaining rates |
| Permit storage    | The app stores and finds permits | for storing permits |
| Payment system    | The app charges a card           | for paying          |
| Clock             | The app reads the current time   | for getting time    |

The port returns “the rate named X” from a file or from another app: the app gets the same rate either way.

## 3. Adapters

Now we choose technologies. Each port gets a default Interactor for tests and a real adapter for production.

| Port                | Default Interactor     | Real adapter                       |
| ------------------- | ---------------------- | ---------------------------------- |
| for parking cars    | `Japa` tests           | Controller action and Inertia page |
| for checking cars   | `Japa` tests           | Controller action and Inertia page |
| for obtaining rates | In-memory rates fake   | Rate file reader                   |
| for storing permits | In-memory permits fake | Lucid permit repository            |
| for paying          | Payment fake           | HTTP client for the payment system |
| for getting time    | Fixed clock fake       | System clock                       |

## 4. The whole picture

We draw everything in one diagram. Notice the invisible links (`~~~`): they keep the driving ports on the left of the hexagon.

```mermaid
flowchart LR
  subgraph app["BlueZone"]
    ForParkingCars{{"for parking cars"}}
    ForCheckingCars{{"for checking cars"}}
    ForObtainingRates{{"for obtaining rates"}}
    ForStoringPermits{{"for storing permits"}}
    ForPaying{{"for paying"}}
    ForGettingTime{{"for getting time"}}
    ForParkingCars ~~~ ForObtainingRates
    ForParkingCars ~~~ ForPaying
    ForCheckingCars ~~~ ForStoringPermits
    ForCheckingCars ~~~ ForGettingTime
  end
  CarDriver(["Car driver"]) --> CarDriverUi["Controller action and Inertia page"] --> ForParkingCars
  ParkingTests["Japa tests"] --> ForParkingCars
  Inspector(["Parking inspector"]) --> InspectorUi["Controller action and Inertia page"] --> ForCheckingCars
  CheckingTests["Japa tests"] --> ForCheckingCars
  ForObtainingRates --> RateFileReader["Rate file reader"] --> RateFiles[("Rate files")]
  ForObtainingRates --> RatesFake["In-memory rates fake"]
  ForStoringPermits --> PermitRepository["Lucid permit repository"] --> PermitDb[("Permit database")]
  ForStoringPermits --> PermitsFake["In-memory permits fake"]
  ForPaying --> PaymentClient["Payment HTTP client"] --> PaymentSystem[("Payment system")]
  ForPaying --> PaymentFake["Payment fake"]
  ForGettingTime --> SystemClock["System clock"]
  ForGettingTime --> ClockFake["Fixed clock fake"]
```

## 5. Driving ports

Last, we write out how each actor talks to its driving port, then the code of that port.

### for parking cars

The actor (A) and the port (P) talk like this:

```text
A: Asks for a parking permit
P: Returns all rates, indexed by name
A: Enters the car plate, the rate name, the end of the period and the payment card
P: Issues the permit
```

The port offers `getAllRatesByName` and `issuePermit`.

```ts
import type { DateTime } from 'luxon'

export abstract class ForParkingCars {
  /**
   * Returns all rates of the city, indexed by rate name.
   * Throws no exception. Returns an empty map when the city has no rates.
   */
  abstract getAllRatesByName(): Promise<Map<string, RateData>>

  /**
   * Issues a permit for a car in a regulated area, valid until a given time,
   * paid with a card. The permit starts now.
   *
   * Calculates the price from the minutes of the period and the rate of the
   * area, charges it to the card, then stores the permit.
   *
   * Throws UnknownRateError when no rate has the given name.
   * Throws InvalidPermitPeriodError when the period breaks the rules of the rate.
   * Throws PaymentRefusedError when the payment system refuses the card.
   */
  abstract issuePermit(permitRequest: PermitRequest): Promise<PermitTicket>
}

/** The period is shorter or longer than the rate allows, or outside its timetable. */
export class InvalidPermitPeriodError extends Error {}

/** The payment system refused to charge the card. */
export class PaymentRefusedError extends Error {}

export type RateData = {
  name: string
  costPerHour: MoneyDto
  minMinutesAllowed: number
  maxMinutesAllowed: number
  timetable: TimeTableDto
}

/** amount: decimal string, such as "1.25". */
export type MoneyDto = { amount: string; currencySymbol: string }

/** Intervals for each day, keyed by ISO weekday (1 = Monday). */
export type TimeTableDto = { intervalsByWeekday: Map<number, TimeIntervalDto[]> }

/** Times as "HH:mm". */
export type TimeIntervalDto = { minTime: string; maxTime: string }

/**
 * carPlate: plate of the car to get the permit for
 * rateName: rate of the area where the car parks
 * endingDateTime: when the permit expires
 * paymentCard: card to charge the price to
 */
export type PermitRequest = {
  carPlate: string
  rateName: string
  endingDateTime: DateTime
  paymentCard: PaymentCardData
}

/**
 * number: 16 digits
 * cvv: 3 digits
 * expiration: the month from which the card is no longer valid
 */
export type PaymentCardData = {
  number: string
  cvv: string
  expiration: { year: number; month: number }
}

/**
 * code: unique identifier of the permit
 * startingDateTime, endingDateTime: the permit period
 * price: amount paid for the permit
 */
export type PermitTicket = {
  code: string
  carPlate: string
  startingDateTime: DateTime
  endingDateTime: DateTime
  rateName: string
  price: MoneyDto
}
```

`issuePermit` and `illegallyParkedCar` both need the current time, so it comes from a driven port `ForGettingTime` and not from a clock argument.

### for checking cars

The actor (A) and the port (P) talk like this:

```text
A: Enters the car plate and the rate name
P: Says whether the car is parked illegally
```

The port offers `illegallyParkedCar`.

```ts
export abstract class ForCheckingCars {
  /**
   * Returns true when the car has no active permit for the rate.
   * A permit is active while the current time is before its end.
   *
   * Throws UnknownRateError when no rate has the given name.
   */
  abstract illegallyParkedCar(carPlate: string, rateName: string): Promise<boolean>
}
```

### Shared types

```ts
/** No rate has the given name. */
export class UnknownRateError extends Error {}
```

## Open questions

- Can a car driver extend an active permit? Assumed no: the driver buys a new permit.

We now have the whole design document of BlueZone, from its terms to its open questions.
