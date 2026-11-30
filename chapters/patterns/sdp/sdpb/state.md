# Software Design Patterns / Behavioral / State

> PL: Stan

## Preview 🎉

- <a href="./demo/state/">demo/state</a>

## Description

**Stan** to wzorzec behawioralny, w którym obiekt zmienia swoje zachowanie
wraz ze zmianą wewnętrznego stanu. Z zewnątrz wygląda to tak, jakby obiekt
zmienił klasę: ta sama metoda `pay()` robi co innego dla zamówienia nowego,
opłaconego i wysłanego.

Zamiast powtarzać w każdej metodzie warunki sprawdzające aktualny status,
każdy stan dostaje własną klasę z tym samym zestawem metod. Obiekt główny
(kontekst) trzyma referencję do aktualnego stanu i przekazuje mu wywołania,
a stany same decydują, kiedy przełączyć kontekst na kolejny. To zapis
automatu skończonego (maszyny stanów) w postaci obiektów.

- Use Cases (kiedy stosować)
  - Obiekt ma kilka wyraźnych stanów i jasno określone przejścia między nimi
    (zamówienie, dokument, odtwarzacz, połączenie sieciowe).
  - Te same warunki `if`/`switch` po statusie powtarzają się w wielu metodach.
  - Stanów przybywa i każdy kolejny wymusza zmiany w wielu miejscach.
- Pros
  - [Single Responsibility Principle](chapters/patterns/solid/single-responsibility-principle.md) -
    zachowanie jednego stanu jest w jednej klasie.
  - [Open-Closed Principle](chapters/patterns/solid/open-closed-principle.md) -
    nowy stan to nowa klasa, bez zmian w kontekście.
  - Znikają rozbudowane warunki, a przejścia są jawne.
- Cons
  - Przerost przy 2-3 stanach, które rzadko się zmieniają.
  - Więcej klas, a logika przejść jest rozproszona po stanach.

### State vs Strategy

Budowa obu wzorców jest prawie taka sama (kontekst deleguje do wymiennego
obiektu), różni je intencja.

- [Strategy](chapters/patterns/sdp/sdpb/strategy.md) - algorytm wybiera
  klient, a strategie nie wiedzą o sobie nawzajem.
- **State** - stany znają kolejne stany i same przełączają kontekst.

## Diagram

```mermaid
flowchart LR
    Start([start]) --> New[NewState]
    New -->|"pay()"| Paid[PaidState]
    Paid -->|"ship()"| Shipped[ShippedState]
    New -->|"ship()"| New
    Paid -->|"pay()"| Paid
    Shipped -->|"pay() / ship()"| Shipped
```

Przejścia do tego samego stanu oznaczają, że operacja jest odrzucana
z komunikatem, a stan się nie zmienia.

## Example

### Problem - warunki po statusie w każdej metodzie

```js
class Order {
  constructor() {
    this.status = "new";
  }
  pay() {
    if (this.status === "new") {
      this.status = "paid";
      console.log("Order paid");
    } else if (this.status === "paid") {
      console.log("Order is already paid");
    } else if (this.status === "shipped") {
      console.log("Order is already shipped");
    }
  }
  ship() {
    if (this.status === "new") {
      console.log("Pay for the order first");
    } else if (this.status === "paid") {
      this.status = "shipped";
      console.log("Order shipped");
    } else if (this.status === "shipped") {
      console.log("Order is already shipped");
    }
  }
}

const order = new Order();
order.ship();
order.pay();
order.pay();
order.ship();
order.ship();

// A new status (e.g. "cancelled") = a new branch in EVERY method.
```

### Solution - każdy stan w osobnej klasie

```js
// Each state is a separate class with the same set of methods.
class NewState {
  pay(order) {
    console.log("Order paid");
    order.setState(new PaidState());
  }
  ship() {
    console.log("Pay for the order first");
  }
}

class PaidState {
  pay() {
    console.log("Order is already paid");
  }
  ship(order) {
    console.log("Order shipped");
    order.setState(new ShippedState());
  }
}

class ShippedState {
  pay() {
    console.log("Order is already shipped");
  }
  ship() {
    console.log("Order is already shipped");
  }
}

// Context: delegates the behavior to the current state.
class Order {
  constructor() {
    this.state = new NewState();
  }
  setState(state) {
    this.state = state;
  }
  pay() {
    this.state.pay(this);
  }
  ship() {
    this.state.ship(this);
  }
}

const order = new Order();
order.ship(); // 'Pay for the order first'
order.pay(); // 'Order paid'
order.pay(); // 'Order is already paid'
order.ship(); // 'Order shipped'
order.ship(); // 'Order is already shipped'

// A new status = a new class, the existing ones stay untouched.
```

## Resources

- 🚀 <https://refactoring.guru/design-patterns/state>
- <https://www.dofactory.com/javascript/state-design-pattern>
- <https://en.wikipedia.org/wiki/State_pattern>
