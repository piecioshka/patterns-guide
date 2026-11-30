# Enterprise Integration Patterns / Message Broker

> PL: Broker wiadomości

## Preview 🎉

- <a href="./demo/message-broker/">demo/message-broker</a>

## Description

**Message Broker** to centralny pośrednik, który odbiera wiadomości od
wszystkich aplikacji i dostarcza je właściwym odbiorcom. Zamiast siatki
połączeń "każdy z każdym" powstaje gwiazda (hub-and-spoke): aplikacja zna
tylko brokera, a nie inne aplikacje.

Nadawca publikuje wiadomość, a broker decyduje, dokąd ją przekazać, np. według
tematu albo treści
([Content-based Router](chapters/patterns/eip/content-based-router.md)).
W jednym procesie tę samą ideę realizuje
[PubSub](chapters/patterns/sdp/sdpb/pubsub.md), a w świecie obiektów
[Mediator](chapters/patterns/sdp/sdpb/mediator.md). Między procesami robią to
m.in. RabbitMQ, Apache Kafka i NATS.

- Use Cases (kiedy stosować)
  - Wiele aplikacji lub modułów wymienia się zdarzeniami i liczba połączeń
    rośnie z każdym nowym uczestnikiem.
  - Chcesz dodawać odbiorców bez zmiany nadawcy.
  - Potrzebujesz jednego miejsca na routing, monitoring i kontrolę przepływu.
- Pros
  - Nadawca i odbiorca nie wiedzą o sobie nawzajem (luźne powiązanie).
  - Nowy odbiorca to nowa subskrypcja, bez zmian u nadawcy.
  - Routing jest scentralizowany i łatwy do obejrzenia.
- Cons
  - Pojedynczy punkt awarii i potencjalne wąskie gardło.
  - Trudniej prześledzić, kto reaguje na daną wiadomość.
  - Kolejny element infrastruktury do utrzymania.

## Diagram

```mermaid
flowchart LR
    S[Shop] -->|"publish order.placed"| B((Message Broker))
    B --> BI[Billing]
    B --> SH[Shipping]
    B --> M[Mailer]
    B --> A[Analytics]
```

## Example

### Problem - nadawca zna każdego odbiorcę

`Shop` sam woła wszystkie zainteresowane usługi i zna API każdej z nich.

```js
class Billing {
  charge(order) {
    console.log("Billing: charge", order.id);
  }
}

class Shipping {
  schedule(order) {
    console.log("Shipping: schedule", order.id);
  }
}

class Mailer {
  sendConfirmation(order) {
    console.log("Mailer: confirm", order.id);
  }
}

// The sender knows every receiver and the API of each of them
class Shop {
  constructor(billing, shipping, mailer) {
    this.billing = billing;
    this.shipping = shipping;
    this.mailer = mailer;
  }
  placeOrder(order) {
    this.billing.charge(order);
    this.shipping.schedule(order);
    this.mailer.sendConfirmation(order);
  }
}

const shop = new Shop(new Billing(), new Shipping(), new Mailer());
shop.placeOrder({ id: 1 });

// A new receiver (e.g. analytics) means changing the Shop class
```

### Solution - broker pośredniczy między nadawcą a odbiorcami

```js
// The central hub: receives every message and delivers it
// to all applications interested in a given topic
class MessageBroker {
  constructor() {
    this.subscriptions = new Map();
  }
  subscribe(topic, handler) {
    const handlers = this.subscriptions.get(topic) || [];
    this.subscriptions.set(topic, [...handlers, handler]);
  }
  publish(topic, message) {
    const handlers = this.subscriptions.get(topic) || [];
    handlers.forEach((handler) => handler(message));
  }
}

const broker = new MessageBroker();

// Receivers register on their own
broker.subscribe("order.placed", (order) => {
  console.log("Billing: charge", order.id);
});
broker.subscribe("order.placed", (order) => {
  console.log("Shipping: schedule", order.id);
});
broker.subscribe("order.placed", (order) => {
  console.log("Mailer: confirm", order.id);
});

// The sender knows only the broker and the topic name
class Shop {
  constructor(messageBroker) {
    this.messageBroker = messageBroker;
  }
  placeOrder(order) {
    this.messageBroker.publish("order.placed", order);
  }
}

const shop = new Shop(broker);

// A new receiver does not touch the Shop class
broker.subscribe("order.placed", (order) => {
  console.log("Analytics: track", order.id);
});

shop.placeOrder({ id: 1 });
```

## Tools

- <https://github.com/postaljs/postal.js>

## Resources

- <https://www.enterpriseintegrationpatterns.com/patterns/messaging/MessageBroker.html>
- <https://en.wikipedia.org/wiki/Message_broker>
