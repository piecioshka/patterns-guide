# Enterprise Integration Patterns / Test Message

> PL: Wiadomość testowa

## Preview 🎉

- <a href="./demo/test-message/">demo/test-message</a>

## Description

Komponent może działać i odpowiadać na sygnały kontrolne, a mimo to zwracać
błędne wyniki. Zwykłe sprawdzenie, czy proces żyje, tego nie wykryje.
**Test Message** polega na wpuszczaniu do zwykłego strumienia wiadomości
specjalnej, oznaczonej wiadomości, dla której znamy poprawny wynik.

Rozwiązanie ma kilka ról. _Test Data Generator_ tworzy wiadomość testową,
_Test Message Injector_ oznacza ją i dokłada do strumienia,
_Test Message Separator_ wyłapuje jej wynik na wyjściu, a
_Test Data Verifier_ porównuje wynik z oczekiwanym. Prawdziwe wiadomości płyną
dalej bez zmian.

- Use Cases (kiedy stosować)
  - Stałe sprawdzanie na produkcji, czy komponent liczy poprawnie.
  - Komponenty, których błąd nie kończy się wyjątkiem, tylko złym wynikiem.
  - Źródło danych o zdrowiu systemu dla
    [Control Bus](chapters/patterns/eip/control-bus.md).
- Pros
  - Wykrywa błędy logiki, a nie tylko brak odpowiedzi.
  - Sprawdza komponent w prawdziwym środowisku i na prawdziwej ścieżce.
  - Nie wymaga zmian w samym komponencie, o ile przenosi on nagłówki.
- Cons
  - Wiadomość testowa nie może wywołać prawdziwych skutków (faktura, przelew,
    e-mail), więc trzeba ją pewnie odfiltrować.
  - Dodatkowy ruch i dodatkowe elementy na wejściu i wyjściu.
  - Testuje tylko przypadki, które przygotujesz.

## Diagram

```mermaid
flowchart LR
    G[Test Data Generator] --> I[Test Message Injector]
    A[Application messages] --> I
    I --> P[Processor]
    P --> S[Test Message Separator]
    S -->|real results| O[Output channel]
    S -->|test results| V[Test Data Verifier]
```

## Example

### Problem - komponent żyje, ale liczy źle

Monitor pyta tylko, czy procesor odpowiada. Procesor odpowiada, a klienci
dostają faktury z błędną kwotą.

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
const results = new Channel();

// Processor: adds 23% VAT, but somebody left an outdated rate here
const processor = {
  isAlive: () => true,
  process(message) {
    const gross = Math.round(message.body.net * 1.22);
    results.send({ header: message.header, body: { gross } });
  },
};
requests.subscribe((message) => processor.process(message));

results.subscribe((message) => {
  console.log("Invoice issued with gross price:", message.body.gross);
});

// Monitor: checks only if the processor responds at all
console.log("Is processor alive?", processor.isAlive());

requests.send({ header: {}, body: { net: 200 } });

// The heartbeat is fine, but customers get wrong invoices (244, not 246)
```

### Solution - oznaczona wiadomość ze znanym wynikiem

Procesor ma ten sam błąd, ale tym razem weryfikator go wykrywa. Wynik testowy
nie trafia do faktur.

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
const results = new Channel();
const invoices = new Channel();
const testResults = new Channel();

// Processor: adds 23% VAT, but somebody left an outdated rate here
requests.subscribe((message) => {
  const gross = Math.round(message.body.net * 1.22);
  results.send({ header: message.header, body: { gross } });
});

// Test Message Separator: routes test results away from real ones
results.subscribe((message) => {
  const output = message.header.test ? testResults : invoices;
  output.send(message);
});

invoices.subscribe((message) => {
  console.log("Invoice issued with gross price:", message.body.gross);
});

// Test Data Verifier: compares the actual result with the expected one
const expected = { gross: 123 };
testResults.subscribe((message) => {
  const healthy = message.body.gross === expected.gross;
  console.log("Is processor healthy?", healthy, {
    expected: expected.gross,
    actual: message.body.gross,
  });
});

// Test Data Generator + Injector: a tagged message in the regular stream
requests.send({ header: { test: true }, body: { net: 100 } });

requests.send({ header: {}, body: { net: 200 } });
```

## Resources

- <https://www.enterpriseintegrationpatterns.com/patterns/messaging/TestMessage.html>
