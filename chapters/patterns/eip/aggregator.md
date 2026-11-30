# Enterprise Integration Patterns / Aggregator

> PL: Agregator

## Preview 🎉

- <a href="./demo/aggregator/">demo/aggregator</a>

## Description

**Aggregator** to filtr ze stanem, który zbiera powiązane ze sobą wiadomości
i dopiero z kompletu składa jedną, zbiorczą wiadomość. Pojedyncze kawałki
(np. pozycje jednego zamówienia albo odpowiedzi kilku dostawców) przychodzą
osobno i w dowolnej kolejności, a odbiorca chce dostać całość naraz.

Agregator musi odpowiedzieć na trzy pytania: które wiadomości należą do siebie
(korelacja, zwykle po
[Correlation Identifier](chapters/patterns/eip/correlation-identifier.md)),
kiedy komplet jest gotowy (warunek kompletności: liczba sztuk, timeout,
pierwsza najlepsza odpowiedź) i jak połączyć kawałki w jedną wiadomość
(algorytm agregacji).

- Use Cases (kiedy stosować)
  - Sklejenie wyników po tym, jak [Splitter](chapters/patterns/eip/splitter.md)
    rozbił wiadomość na części przetwarzane osobno.
  - Zebranie odpowiedzi od wielu odbiorców w
    [Scatter-Gather](chapters/patterns/eip/scatter-gather.md)
    (np. wybór najlepszej oferty).
  - Łączenie drobnych zdarzeń w paczki (batch), żeby odciążyć odbiorcę.
- Pros
  - Odbiorca dostaje jedną kompletną wiadomość i nie musi nic wiedzieć
    o kawałkach.
  - Kolejność przychodzenia kawałków przestaje mieć znaczenie.
  - Strategię kompletności i sposób łączenia można wymieniać niezależnie.
- Cons
  - Agregator trzyma stan: niekompletne grupy zajmują pamięć i giną przy
    restarcie, jeśli nie są utrwalane.
  - Trzeba zdecydować, co zrobić, gdy brakujący kawałek nigdy nie dotrze
    (timeout, wynik częściowy).
  - Spóźnione wiadomości i duplikaty wymagają osobnej obsługi.

## Diagram

```mermaid
flowchart LR
    S[Splitter] --> M1["item: book (order A)"]
    S --> M2["item: pen (order B)"]
    S --> M3["item: lamp (order A)"]
    M1 --> A[Aggregator]
    M2 --> A
    M3 --> A
    A --> O1["order A: book + lamp"]
    A --> O2["order B: pen"]
    O1 --> C[Consumer]
    O2 --> C
```

## Example

### Problem - odbiorca widzi tylko kawałki

Zamówienie zostało rozbite na osobne wiadomości, po jednej na pozycję.
Odbiorca wystawia fakturę dla każdej z nich, bo nie wie, czy zamówienie jest
już kompletne.

```js
// One order was split into separate messages, one per item
const messages = [
  { orderId: "A", item: "book", price: 40, total: 2 },
  { orderId: "B", item: "pen", price: 5, total: 1 },
  { orderId: "A", item: "lamp", price: 60, total: 2 },
];

// The consumer sees every piece separately
// and cannot tell whether the order is complete
function handleInvoice(message) {
  console.log(`Invoice for order ${message.orderId}: ${message.price}`);
}

messages.forEach(handleInvoice);

// Order "A" got two invoices, each with a partial amount
```

### Solution - agregator składa komplet w jedną wiadomość

```js
const messages = [
  { orderId: "A", item: "book", price: 40, total: 2 },
  { orderId: "B", item: "pen", price: 5, total: 1 },
  { orderId: "A", item: "lamp", price: 60, total: 2 },
];

class Aggregator {
  constructor(onComplete) {
    this.onComplete = onComplete;
    this.groups = new Map();
  }

  handle(message) {
    // Correlation: messages with the same orderId belong together
    const group = this.groups.get(message.orderId) || [];
    group.push(message);
    this.groups.set(message.orderId, group);

    // Completeness condition: wait until all pieces have arrived
    if (group.length < message.total) return;
    this.groups.delete(message.orderId);

    // Aggregation algorithm: merge the pieces into a single message
    this.onComplete({
      orderId: message.orderId,
      items: group.map((piece) => piece.item),
      amount: group.reduce((sum, piece) => sum + piece.price, 0),
    });
  }
}

function handleInvoice(order) {
  const items = order.items.join(", ");
  console.log(`Invoice for order ${order.orderId}: ${order.amount} (${items})`);
}

const aggregator = new Aggregator(handleInvoice);
messages.forEach((message) => aggregator.handle(message));
```

## Resources

- <https://www.enterpriseintegrationpatterns.com/patterns/messaging/Aggregator.html>
