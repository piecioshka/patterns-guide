# Enterprise Integration Patterns / Scatter-Gather

> PL: Rozprosz i zbierz

## Preview 🎉

- <a href="./demo/scatter-gather/">demo/scatter-gather</a>

## Description

**Scatter-Gather** rozsyła to samo pytanie do wielu odbiorców, a potem zbiera
ich odpowiedzi w jedną wiadomość. Klasyczny przykład to zapytanie ofertowe:
pytasz kilku dostawców o cenę i wybierasz najlepszą ofertę.

Wzorzec składa się z dwóch części. Rozsyłanie (_scatter_) to zwykle kanał
[Publish-Subscribe](chapters/patterns/sdp/sdpb/pubsub.md) albo lista odbiorców.
Zbieranie (_gather_) robi
[Aggregator](chapters/patterns/eip/aggregator.md), który decyduje, kiedy ma już
komplet i jak z wielu odpowiedzi zrobić jedną. Pytający widzi tylko jedno
żądanie i jedną odpowiedź.

- Use Cases (kiedy stosować)
  - Porównanie ofert od wielu dostawców (cena, termin, kurs waluty).
  - Wyszukiwanie w kilku źródłach naraz i scalenie wyników.
  - Równoległe sprawdzenia, z których potrzebny jest jeden wspólny werdykt.
- Pros
  - Pytający nie zna odbiorców, nowy dostawca dopisuje się sam.
  - Odbiorcy mogą pracować równolegle.
  - Logika łączenia odpowiedzi siedzi w jednym miejscu.
- Cons
  - Trzeba ustalić, kiedy zbieranie się kończy: limit czasu, komplet odpowiedzi
    albo pierwsza wystarczająco dobra.
  - Wolny albo milczący odbiorca opóźnia lub zubaża wynik.
  - Odpowiedzi trzeba powiązać z pytaniem
    ([Correlation Identifier](chapters/patterns/eip/correlation-identifier.md)).

## Diagram

```mermaid
flowchart LR
    R[Requester] -->|quote request| B((Broadcast))
    B --> A[Vendor A]
    B --> C[Vendor B]
    B --> D[Vendor C]
    A -->|quote| G[Aggregator]
    C -->|quote| G
    D -->|quote| G
    G -->|best quote| R
```

## Example

### Problem - pytający zna każdego dostawcę

Kod odpytuje dostawców po kolei i sam wybiera najlepszą ofertę. Nowy dostawca
wymaga zmiany w tym miejscu, a gdy ktoś o niej zapomni, wynik jest gorszy.

```js
const vendorA = { quote: () => ({ vendor: "A", price: 120 }) };
const vendorB = { quote: () => ({ vendor: "B", price: 95 }) };
const vendorC = { quote: () => ({ vendor: "C", price: 80 }) };

// The requester knows every vendor and asks them one by one
const quotes = [];
quotes.push(vendorA.quote("laptop"));
quotes.push(vendorB.quote("laptop"));
// vendorC joined last week, but nobody added it here

// The requester also has to combine the answers by hand
let best = quotes[0];
quotes.forEach((quote) => {
  if (quote.price < best.price) {
    best = quote;
  }
});

console.log("Best quote:", best); // B for 95, although C offers 80
```

### Solution - jedno rozgłoszenie i agregator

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

const quoteRequests = new Channel(); // broadcast to all subscribers
const quoteReplies = new Channel();

// Vendors subscribe on their own, the requester does not know them
const prices = { A: 120, B: 95, C: 80 };
Object.keys(prices).forEach((vendor) => {
  quoteRequests.subscribe(() => {
    quoteReplies.send({ body: { vendor, price: prices[vendor] } });
  });
});

// Aggregator: gathers the replies and reduces them to a single message
class Aggregator {
  constructor() {
    this.quotes = [];
  }
  add(message) {
    this.quotes.push(message.body);
  }
  // Returns the cheapest quote (null when nobody answered)
  // and starts fresh, so the next request does not mix replies
  best() {
    const quotes = this.quotes;
    this.quotes = [];
    return quotes.reduce((best, quote) => {
      return best === null || quote.price < best.price ? quote : best;
    }, null);
  }
}

const aggregator = new Aggregator();
quoteReplies.subscribe((message) => aggregator.add(message));

// Scatter: one broadcast instead of a call per vendor
quoteRequests.send({ body: { product: "laptop" } });

// Gather: a single, combined answer
console.log("Best quote:", aggregator.best());
```

## Resources

- <https://www.enterpriseintegrationpatterns.com/patterns/messaging/BroadcastAggregate.html>
- <https://camel.apache.org/components/latest/eips/scatter-gather.html>
