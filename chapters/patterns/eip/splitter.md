# Enterprise Integration Patterns / Splitter

> PL: Rozdzielacz

## Preview 🎉

- <a href="./demo/splitter/">demo/splitter</a>

## Description

Jedna wiadomość często zawiera wiele elementów, które trzeba obsłużyć osobno,
np. zamówienie z kilkoma pozycjami. **Splitter** przyjmuje taką złożoną
wiadomość i wysyła dalej osobną wiadomość dla każdego elementu.

Odbiorcy dostają małe, proste wiadomości i nie muszą znać budowy całości. Żeby
dało się później złożyć wyniki z powrotem, każda część dostaje w nagłówku
identyfikator całości, numer kolejny i liczbę części. Z tych danych korzysta
[Aggregator](chapters/patterns/eip/aggregator.md), czyli wzorzec odwrotny do
Splittera.

- Use Cases (kiedy stosować)
  - Pozycje zamówienia obsługiwane przez różne systemy (magazyny, dostawcy).
  - Plik albo paczka rekordów przetwarzana rekord po rekordzie.
  - Przed [Content-Based Router](chapters/patterns/eip/content-based-router.md),
    gdy każdy element ma trafić w inne miejsce.
- Pros
  - Odbiorcy są prostsi: obsługują jeden element i nie powtarzają pętli.
  - Elementy można przetwarzać niezależnie i równolegle.
  - Zmiana budowy wiadomości złożonej dotyka tylko Splittera.
- Cons
  - Więcej wiadomości w systemie.
  - Części mogą dotrzeć w innej kolejności albo nie dotrzeć wcale.
  - Składanie wyników wymaga dodatkowych danych w nagłówku i Aggregatora.

## Diagram

```mermaid
flowchart LR
    O["Order (3 items)"] --> S[Splitter]
    S --> I1[Item 1 of 3]
    S --> I2[Item 2 of 3]
    S --> I3[Item 3 of 3]
```

## Example

### Problem - każdy odbiorca sam rozbiera zamówienie

```js
class Channel {
  constructor() {
    this.handlers = [];
  }
  subscribe(handler) {
    this.handlers.push(handler);
  }
  send(message) {
    this.handlers.forEach((handler) => handler(message));
  }
}

const orders = new Channel();

// Every consumer gets the whole order and has to dig through it
orders.subscribe((message) => {
  message.body.items
    .filter((item) => item.type === "book")
    .forEach((item) => console.log("Bookstore reserves:", item.name));
});

orders.subscribe((message) => {
  message.body.items
    .filter((item) => item.type === "game")
    .forEach((item) => console.log("Game store reserves:", item.name));
});

orders.send({
  body: {
    orderId: 7,
    items: [
      { type: "book", name: "Enterprise Integration Patterns" },
      { type: "game", name: "Chess" },
      { type: "book", name: "Refactoring" },
    ],
  },
});

// Each consumer repeats the same loop and depends on the order structure
```

### Solution - jedna wiadomość na każdą pozycję

```js
class Channel {
  constructor() {
    this.handlers = [];
  }
  subscribe(handler) {
    this.handlers.push(handler);
  }
  send(message) {
    this.handlers.forEach((handler) => handler(message));
  }
}

const orders = new Channel();
const orderItems = new Channel();

// Splitter: one composite message in, one message per item out
orders.subscribe((message) => {
  const { orderId, items } = message.body;
  items.forEach((item, index) => {
    // The header lets an Aggregator put the order back together later
    const header = { orderId, sequence: index + 1, size: items.length };
    orderItems.send({ header, body: item });
  });
});

// Consumers handle a single item and know nothing about orders
orderItems.subscribe((message) => {
  if (message.body.type === "book") {
    console.log("Bookstore reserves:", message.body.name, message.header);
  }
});

orderItems.subscribe((message) => {
  if (message.body.type === "game") {
    console.log("Game store reserves:", message.body.name, message.header);
  }
});

orders.send({
  body: {
    orderId: 7,
    items: [
      { type: "book", name: "Enterprise Integration Patterns" },
      { type: "game", name: "Chess" },
      { type: "book", name: "Refactoring" },
    ],
  },
});
```

## Resources

- <https://www.enterpriseintegrationpatterns.com/patterns/messaging/Sequencer.html>
- <https://camel.apache.org/components/latest/eips/split-eip.html>
