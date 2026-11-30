# Enterprise Integration Patterns / Pipes-And-Filters

> PL: Potoki i filtry

## Preview 🎉

- <a href="./demo/pipes-and-filters/">demo/pipes-and-filters</a>

## Description

**Pipes-And-Filters** dzieli duże przetwarzanie wiadomości na łańcuch małych,
niezależnych kroków (filtrów) połączonych kanałami (potokami). Każdy filtr ma
ten sam prosty interfejs: dostaje wiadomość, robi jedną rzecz i przekazuje
wynik dalej. Nie wie, kto stoi przed nim ani za nim.

To ta sama idea co potoki w Uniksie (`cat access.log | grep 500 | wc -l`)
albo łańcuch middleware'ów w Express. Ponieważ filtry mają wspólny interfejs,
można je dowolnie przestawiać, dokładać, usuwać i używać ponownie w innych
przepływach.

- Use Cases (kiedy stosować)
  - Wiadomość przed właściwą obsługą przechodzi kilka etapów: dekodowanie,
    uwierzytelnienie, walidacja, usuwanie duplikatów.
  - Te same kroki powtarzają się w różnych przepływach.
  - Etapy mają być rozwijane, testowane albo skalowane niezależnie.
- Pros
  - [Single Responsibility Principle](chapters/patterns/solid/single-responsibility-principle.md):
    każdy filtr robi jedną rzecz i łatwo go przetestować.
  - [Open-Closed Principle](chapters/patterns/solid/open-closed-principle.md):
    nowy krok to nowy filtr, bez ruszania pozostałych.
  - Filtry można składać w różne potoki i uruchamiać równolegle.
- Cons
  - Więcej elementów i kanałów niż w jednym dużym kroku.
  - Narzut na przekazywanie wiadomości między filtrami.
  - Filtry muszą uzgodnić wspólny format wiadomości, a obsługa błędów
    rozkłada się na cały łańcuch.

## Diagram

```mermaid
flowchart LR
    I[Incoming message] -->|pipe| D[decode]
    D -->|pipe| A[authenticate]
    A -->|pipe| U[deduplicate]
    U -->|pipe| O[accept order]
```

## Example

### Problem - jeden wielki krok robi wszystko

Dekodowanie, uwierzytelnienie, usuwanie duplikatów i logika biznesowa siedzą
w jednej funkcji. Nie da się użyć ponownie ani przetestować jednego etapu.

```js
const seenIds = new Set();

// One big step: decoding, authentication, de-duplication
// and the business logic are glued together
function handleOrder(rawMessage) {
  const message = JSON.parse(rawMessage);

  if (message.token !== "secret") {
    console.log("Rejected: not authenticated");
    return;
  }

  if (seenIds.has(message.id)) {
    console.log("Rejected: duplicate");
    return;
  }
  seenIds.add(message.id);

  console.log("Order accepted", message.id);
}

handleOrder('{"id":1,"token":"secret"}');
handleOrder('{"id":1,"token":"secret"}');
handleOrder('{"id":2,"token":"oops"}');

// How to reuse only the authentication for another message type?
// How to change the order of the steps or test a single one?
```

### Solution - małe filtry połączone w potok

```js
// Filters: small, independent steps with the same interface.
// Each takes a message and returns a message (or null to drop it)
const decode = (rawMessage) => JSON.parse(rawMessage);

const authenticate = (message) => {
  if (message.token === "secret") return message;
  console.log("Rejected: not authenticated");
  return null;
};

const createDeduplicator = () => {
  const seenIds = new Set();
  return (message) => {
    if (seenIds.has(message.id)) {
      console.log("Rejected: duplicate");
      return null;
    }
    seenIds.add(message.id);
    return message;
  };
};

const acceptOrder = (message) => {
  console.log("Order accepted", message.id);
  return message;
};

// Pipes: connect the output of one filter to the input of the next one
const createPipeline = (...filters) => {
  return (input) => {
    return filters.reduce((message, filter) => {
      return message === null ? null : filter(message);
    }, input);
  };
};

const handleOrder = createPipeline(
  decode,
  authenticate,
  createDeduplicator(),
  acceptOrder,
);

handleOrder('{"id":1,"token":"secret"}');
handleOrder('{"id":1,"token":"secret"}');
handleOrder('{"id":2,"token":"oops"}');
```

## Resources

- <https://www.enterpriseintegrationpatterns.com/patterns/messaging/PipesAndFilters.html>
- <https://en.wikipedia.org/wiki/Pipeline_(software)>
