# Enterprise Integration Patterns / Request-Reply

> PL: Żądanie-odpowiedź

## Preview 🎉

- <a href="./demo/request-reply/">demo/request-reply</a>

## Description

Kanał wiadomości działa w jedną stronę: nadawca wrzuca wiadomość i nie dostaje
nic z powrotem. **Request-Reply** rozwiązuje to parą wiadomości na dwóch
osobnych kanałach. _Requester_ wysyła żądanie kanałem żądań, a _Replier_
odsyła wynik kanałem odpowiedzi.

Dzięki temu rozmowa w dwie strony jest możliwa, a obie aplikacje nadal nie
wołają się bezpośrednio i nie muszą działać w tym samym czasie. Odpowiedzią
może być wynik, samo potwierdzenie albo informacja o błędzie.

- Use Cases (kiedy stosować)
  - Nadawca potrzebuje wyniku: zapytanie o cenę, stan magazynu, status
    zamówienia.
  - Zdalne wywołanie procedury (RPC) zrobione na wiadomościach.
  - Nadawca chce potwierdzenia, że polecenie zostało wykonane.
- Pros
  - Komunikacja dwukierunkowa bez bezpośredniego połączenia między aplikacjami.
  - Requester nie musi blokować się na czas przetwarzania.
  - Kanał żądań może obsługiwać wielu odbiorców, którzy dzielą się pracą.
- Cons
  - Dwa kanały do utrzymania zamiast jednego.
  - Przy wielu nadawcach trzeba wskazać, dokąd odesłać odpowiedź
    ([Return Address](chapters/patterns/eip/return-address.md)).
  - Przy wielu żądaniach naraz trzeba dopasować odpowiedź do żądania
    ([Correlation Identifier](chapters/patterns/eip/correlation-identifier.md)).
  - Odpowiedź może nie przyjść nigdy, więc potrzebny jest limit czasu.

## Diagram

```mermaid
sequenceDiagram
    participant Requester
    participant RequestChannel
    participant Replier
    participant ReplyChannel
    Requester->>RequestChannel: request
    RequestChannel->>Replier: request
    Replier->>ReplyChannel: reply
    ReplyChannel->>Requester: reply
```

## Example

### Problem - kanał działa tylko w jedną stronę

Replier liczy cenę, ale nie ma jak jej odesłać. Requester po wysłaniu
wiadomości nie dostaje nic.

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

const requests = new Channel();

// Replier: computes the price, but has no channel to send it back
requests.subscribe((message) => {
  const price = message.body.quantity * 10;
  console.log("Replier computed:", { price });
});

// Requester: a channel is one-way, so nothing comes back
const reply = requests.send({ body: { product: "book", quantity: 3 } });
console.log("Requester received:", { reply });

// How can the requester get the price?
```

### Solution - osobny kanał na odpowiedzi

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

const requests = new Channel();
const replies = new Channel();

// Replier: reads from the request channel, answers on the reply channel
requests.subscribe((message) => {
  const { product, quantity } = message.body;
  replies.send({ body: { product, price: quantity * 10 } });
});

// Requester: listens on the reply channel...
replies.subscribe((message) => {
  console.log("Requester received:", message.body);
});

// ...and sends the request
requests.send({ body: { product: "book", quantity: 3 } });
```

## Resources

- <https://www.enterpriseintegrationpatterns.com/patterns/messaging/RequestReply.html>
- <https://camel.apache.org/components/latest/eips/requestReply-eip.html>
- <https://en.wikipedia.org/wiki/Request%E2%80%93response>
