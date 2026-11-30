# Enterprise Integration Patterns / Correlation Identifier

> PL: Identyfikator korelacji

## Preview 🎉

- <a href="./demo/correlation-identifier/">demo/correlation-identifier</a>

## Description

**Correlation Identifier** to unikalny identyfikator, który odpowiedź
przepisuje z zapytania. Przy komunikacji asynchronicznej
([Request-Reply](chapters/patterns/eip/request-reply.md)) odpowiedzi wracają
z opóźnieniem i w dowolnej kolejności, więc pytający potrzebuje sposobu, żeby
rozpoznać, na które zapytanie właśnie dostał odpowiedź.

Pytający nadaje każdemu zapytaniu identyfikator (`messageId`) i zapamiętuje
go. Odpowiadający wkłada ten sam identyfikator do odpowiedzi jako
`correlationId`. Identyfikator leży w nagłówku wiadomości, nie w danych
biznesowych.

- Use Cases (kiedy stosować)
  - Jeden nadawca ma w locie kilka zapytań do tej samej usługi.
  - Odpowiedzi od wielu usług zbiera
    [Aggregator](chapters/patterns/eip/aggregator.md) albo
    [Scatter-Gather](chapters/patterns/eip/scatter-gather.md).
  - Śledzenie jednego żądania przez wiele usług w logach (correlation ID,
    trace ID).
- Pros
  - Kolejność i czas nadejścia odpowiedzi nie mają znaczenia.
  - Pytający nie musi blokować się w oczekiwaniu na jedną odpowiedź.
  - Ten sam identyfikator ułatwia diagnostykę całego przepływu.
- Cons
  - Każdy uczestnik musi pamiętać o przepisaniu identyfikatora.
  - Pytający przechowuje stan oczekujących zapytań i musi go sprzątać
    (timeouty, odpowiedzi, które nigdy nie przyjdą).
  - Identyfikatory muszą być unikalne w całym systemie.

## Diagram

```mermaid
sequenceDiagram
    participant R as Requestor
    participant S as Replier
    R->>S: request (messageId: 1, product: book)
    R->>S: request (messageId: 2, product: lamp)
    S-->>R: reply (correlationId: 2, price: 60)
    S-->>R: reply (correlationId: 1, price: 40)
    Note over R: correlationId matches the reply with its request
```

## Example

### Problem - odpowiedzi wracają w innej kolejności

Pytający zakłada, że odpowiedzi przyjdą w kolejności zapytań. Usługa odpowiada
w odwrotnej, więc ceny trafiają do nie tych produktów.

```js
const prices = { book: 40, lamp: 60 };

// The service is asynchronous: replies may come back in any order
class PriceService {
  constructor() {
    this.requests = [];
  }
  send(request) {
    this.requests.push(request);
  }
  flush(onReply) {
    this.requests
      .reverse()
      .forEach((request) => onReply({ price: prices[request.product] }));
  }
}

const service = new PriceService();
const asked = [];

function askForPrice(product) {
  asked.push(product);
  service.send({ product });
}

function onReply(reply) {
  // A guess: replies arrive in the same order as requests
  const product = asked.shift();
  console.log(`${product} costs ${reply.price}`);
}

askForPrice("book");
askForPrice("lamp");
service.flush(onReply);

// "book costs 60" and "lamp costs 40" - the replies were mixed up
```

### Solution - odpowiedź niesie identyfikator zapytania

```js
const prices = { book: 40, lamp: 60 };

class PriceService {
  constructor() {
    this.requests = [];
  }
  send(request) {
    this.requests.push(request);
  }
  flush(onReply) {
    this.requests.reverse().forEach((request) =>
      onReply({
        // The reply carries the identifier of the request it answers
        correlationId: request.messageId,
        price: prices[request.product],
      }),
    );
  }
}

const service = new PriceService();
const pending = new Map();
let nextMessageId = 1;

function askForPrice(product) {
  const messageId = nextMessageId++;
  pending.set(messageId, product);
  service.send({ messageId, product });
}

function onReply(reply) {
  // No guessing: the identifier tells which request this reply belongs to
  const product = pending.get(reply.correlationId);
  pending.delete(reply.correlationId);
  console.log(`${product} costs ${reply.price}`);
}

askForPrice("book");
askForPrice("lamp");
service.flush(onReply);
```

## Resources

- <https://www.enterpriseintegrationpatterns.com/patterns/messaging/CorrelationIdentifier.html>
