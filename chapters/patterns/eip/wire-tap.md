# Enterprise Integration Patterns / Wire Tap | Tee

> PL: Podsłuch

## Preview 🎉

- <a href="./demo/wire-tap/">demo/wire-tap</a>

## Description

W kanale typu punkt-punkt każdą wiadomość dostaje dokładnie jeden odbiorca.
Jeśli podepniesz drugiego odbiorcę, żeby zajrzeć w ruch, to zabierze on część
wiadomości właściwemu odbiorcy. **Wire Tap** pozwala podglądać wiadomości bez
tego skutku.

Wire Tap to prosty element wstawiony w kanał: ma jedno wejście i dwa wyjścia.
Każdą wiadomość przekazuje bez zmian na główne wyjście, a jej kopię wysyła na
drugi kanał, gdzie może ją czytać log, audyt albo narzędzie do debugowania.
Nazwa _Tee_ pochodzi od trójnika hydraulicznego i polecenia `tee` z Uniksa.

- Use Cases (kiedy stosować)
  - Logowanie i audyt wiadomości płynących kanałem.
  - Debugowanie i testowanie integracji na żywym ruchu.
  - Zasilanie statystyk albo
    [Control Bus](chapters/patterns/eip/control-bus.md) kopią ruchu.
- Pros
  - Nadawca i odbiorca nie wymagają zmian i nie wiedzą o podsłuchu.
  - Podgląd nie zabiera wiadomości właściwemu odbiorcy.
  - Podsłuch można dodać i usunąć bez ruszania logiki biznesowej.
- Cons
  - Dwa razy więcej wiadomości i dodatkowy skok w kanale.
  - Kopia może zawierać dane wrażliwe, które trafią w nowe miejsce.
  - Wire Tap tylko kopiuje. Do zmiany wiadomości służy osobny krok w
    [Pipes and Filters](chapters/patterns/eip/pipes-and-filters.md).

## Diagram

```mermaid
flowchart LR
    S[Sender] --> W[Wire Tap]
    W -->|original message| R[Receiver]
    W -->|copy| T[Audit log]
```

## Example

### Problem - drugi odbiorca zabiera wiadomości

Audyt podpięty wprost do kolejki dostaje co drugie zamówienie, więc dział
rozliczeń nigdy ich nie zobaczy.

```js
// Point-to-Point Channel: each message goes to exactly one consumer
class Queue {
  constructor() {
    this.consumers = [];
    this.sent = 0;
  }
  subscribe(consumer) {
    this.consumers.push(consumer);
  }
  send(message) {
    const consumer = this.consumers[this.sent % this.consumers.length];
    this.sent += 1;
    consumer(message);
  }
}

const orders = new Queue();

orders.subscribe((message) => {
  console.log("Billing charges order:", message.body.id);
});

// Somebody wants to inspect the traffic and adds a second consumer
orders.subscribe((message) => {
  console.log("Audit log sees order:", message.body.id);
});

[1, 2, 3, 4].forEach((id) => orders.send({ body: { id } }));

// Orders 2 and 4 were never charged, the audit consumer took them
```

### Solution - kopia wiadomości na osobnym kanale

```js
// Point-to-Point Channel: each message goes to exactly one consumer
class Queue {
  constructor() {
    this.consumers = [];
    this.sent = 0;
  }
  subscribe(consumer) {
    this.consumers.push(consumer);
  }
  send(message) {
    const consumer = this.consumers[this.sent % this.consumers.length];
    this.sent += 1;
    consumer(message);
  }
}

const incomingOrders = new Queue();
const orders = new Queue();
const audit = new Queue();

// Wire Tap: forwards each message untouched and publishes a copy
incomingOrders.subscribe((message) => {
  orders.send(message);
  audit.send(structuredClone(message)); // deep copy, body included
});

orders.subscribe((message) => {
  console.log("Billing charges order:", message.body.id);
});

// The inspector listens on its own channel and steals nothing
audit.subscribe((message) => {
  console.log("Audit log sees order:", message.body.id);
});

[1, 2, 3, 4].forEach((id) => incomingOrders.send({ body: { id } }));
```

## Resources

- <https://www.enterpriseintegrationpatterns.com/patterns/messaging/WireTap.html>
- <https://camel.apache.org/components/latest/eips/wireTap-eip.html>
- <https://en.wikipedia.org/wiki/Tee_(command)>
