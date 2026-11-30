# Enterprise Integration Patterns / Message-oriented Middleware

> PL: Oprogramowanie pośredniczące zorientowane na komunikaty

## Preview 🎉

- <a href="./demo/message-oriented-middleware/">demo/message-oriented-middleware</a>

## Description

**Message-oriented Middleware** (MOM) to warstwa pośrednia, przez którą
aplikacje wymieniają się wiadomościami, zamiast wołać się bezpośrednio.
Nadawca wkłada wiadomość do kanału (kolejki) i wraca do swojej pracy.
Middleware przechowuje wiadomość i dostarcza ją odbiorcy, gdy ten będzie
gotowy.

Cała reszta wzorców z tej sekcji, np.
[Message Broker](chapters/patterns/eip/message-broker.md) czy
[Pipes-And-Filters](chapters/patterns/eip/pipes-and-filters.md), jest
budowana na takim fundamencie.

- Założenia
  - Channels are separate from applications
  - Channels are asynchronous & reliable
  - Data is exchanged in self-contained messages
  - Remove location dependencies
  - Remove temporal dependencies
  - Remove data format dependencies
- Use Cases (kiedy stosować)
  - Integracja systemów, które nie zawsze są dostępne w tym samym czasie.
  - Rozładowywanie szczytów ruchu: kolejka działa jak bufor.
  - Długie zadania wykonywane w tle (wysyłka maili, generowanie raportów).
- Pros
  - Nadawca nie musi wiedzieć, gdzie działa odbiorca (lokalizacja).
  - Odbiorca nie musi działać w chwili wysyłki (czas).
  - Wiadomość jest samowystarczalna, a jej format można tłumaczyć po drodze.
- Cons
  - Brak natychmiastowej odpowiedzi, wynik przychodzi później (spójność
    ostateczna).
  - Trudniejsze debugowanie i testowanie przepływu asynchronicznego.
  - Trzeba obsłużyć duplikaty, kolejność i wiadomości, których nie da się
    przetworzyć.
  - Dodatkowa infrastruktura do utrzymania.

## Diagram

```mermaid
sequenceDiagram
    participant S as Sender
    participant Q as Message Queue
    participant R as Receiver
    S->>Q: send (order 1)
    S->>Q: send (order 2)
    Note over R: offline
    R->>Q: connect
    Q-->>R: deliver (order 1)
    Q-->>R: deliver (order 2)
```

## Example

### Problem - bezpośrednie wywołanie wymaga dostępnego odbiorcy

Nadawca woła usługę wprost. Gdy usługa jest niedostępna, zamówienie przepada.

```js
class BillingService {
  constructor() {
    this.online = false;
  }
  charge(orderId, amount) {
    if (!this.online) throw new Error("BillingService is offline");
    console.log(`Charged ${amount} for order ${orderId}`);
  }
}

const billing = new BillingService();

// A direct call: the receiver must be reachable right now,
// and the sender must know where it lives and what its API looks like
function placeOrder(orderId, amount) {
  billing.charge(orderId, amount);
}

try {
  placeOrder(1, 100);
} catch (error) {
  console.log("Order 1 is lost:", error.message);
}

billing.online = true;

// The service is back, but nobody remembers order 1
```

### Solution - kolejka przechowuje wiadomości do czasu odbioru

```js
// The channel lives outside of both applications
// and keeps the messages until somebody receives them
class MessageQueue {
  constructor() {
    this.messages = [];
    this.consumer = null;
  }
  send(message) {
    this.messages.push(message);
    this.deliver();
  }
  connect(consumer) {
    this.consumer = consumer;
    this.deliver();
  }
  deliver() {
    while (this.consumer && this.messages.length > 0) {
      // Remove the message only after the consumer handled it (ack),
      // so an error in the consumer does not lose it
      this.consumer(this.messages[0]);
      this.messages.shift();
    }
  }
}

const orderQueue = new MessageQueue();

// The sender knows only the channel and the message format
function placeOrder(orderId, amount) {
  // A self-contained message: everything the receiver needs is inside
  orderQueue.send({ type: "order.placed", body: { orderId, amount } });
  console.log(`Order ${orderId} accepted`);
}

// The receiver is still offline, yet nothing fails
placeOrder(1, 100);
placeOrder(2, 250);

// The receiver shows up later and gets all waiting messages
orderQueue.connect((message) => {
  const { orderId, amount } = message.body;
  console.log(`Charged ${amount} for order ${orderId}`);
});
```

## Resources

- <https://en.wikipedia.org/wiki/Message-oriented_middleware>
- <https://www.enterpriseintegrationpatterns.com/patterns/messaging/Messaging.html>
- <https://www.enterpriseintegrationpatterns.com/patterns/messaging/MessageChannel.html>
