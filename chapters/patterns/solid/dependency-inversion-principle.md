# Dependency Inversion Principle

> PL: Zasada odwrócenia zależności

## Preview 🎉

- <a href="./demo/dependency-inversion-principle/">demo/dependency-inversion-principle</a>

> _„High-level modules should not depend on low-level modules. Both should
> depend on abstractions."_ - Robert C. Martin

## Description

Litera **D** w [SOLID](https://en.wikipedia.org/wiki/SOLID). Zasada ma dwie
części:

- moduły wysokiego poziomu (reguły biznesowe) nie powinny zależeć od modułów
  niskiego poziomu (baza danych, sieć, system plików) - oba powinny zależeć od
  abstrakcji,
- abstrakcje nie powinny zależeć od szczegółów; to szczegóły zależą od
  abstrakcji.

„Odwrócenie" polega na tym, że to logika biznesowa określa, czego potrzebuje
(np. „coś z metodą `save(order)`"), a szczegół techniczny się do tego
dopasowuje. Strzałka zależności w kodzie wskazuje wtedy od szczegółu do
abstrakcji, czyli odwrotnie niż przepływ wywołań. W JavaScripcie abstrakcją jest
zwykle umówiony kształt obiektu (duck typing) albo interfejs w TypeScripcie.

- Use Cases (kiedy stosować)
  - Logika biznesowa sama tworzy swoje zależności (`new MySqlDatabase()`
    w konstruktorze) albo importuje konkretne sterowniki.
  - Testy jednostkowe wymagają prawdziwej bazy, sieci albo zegara.
  - Szczegół techniczny ma być wymienny: inna baza, inne API, inny dostawca.
- Pros
  - Reguły biznesowe niezależne od infrastruktury i łatwe do testowania.
  - Wymiana szczegółu bez dotykania logiki
    ([Open-Closed Principle](chapters/patterns/solid/open-closed-principle.md)).
  - Luźne sprzężenie między warstwami.
- Cons
  - Dodatkowa warstwa abstrakcji i miejsce, w którym trzeba wszystko poskładać.
  - Trudniej prześledzić, która implementacja faktycznie działa w danym miejscu.
  - Abstrakcja dla zależności, która nigdy się nie zmieni, to zbędny koszt
    ([YAGNI](chapters/patterns/misc/you-arent-gonna-need-it.md)).

## `Dependency Inversion` vs `Dependency Injection`

- **Dependency Inversion** to _zasada projektowa_: mówi, w którą stronę mają
  wskazywać zależności (od szczegółów do abstrakcji).
- [Dependency Injection](chapters/patterns/misc/dependency-injection.md) to
  _technika_: zależność jest przekazywana z zewnątrz (konstruktorem, parametrem,
  setterem), a nie tworzona w środku.
- Wstrzykiwanie jest najpopularniejszym sposobem realizacji tej zasady, ale
  jedno nie gwarantuje drugiego: można wstrzyknąć konkretną klasę
  `MySqlDatabase` i dalej zależeć od szczegółu.
- Obie idee łączy
  [Inversion of Control](chapters/patterns/misc/inversion-of-control.md).

## Diagram

```mermaid
classDiagram
    class OrderService {
        +placeOrder(order)
    }
    class OrderRepository {
        <<interface>>
        +save(order)
    }
    class MySqlOrderRepository {
        +save(order)
    }
    class InMemoryOrderRepository {
        +save(order)
    }
    OrderService --> OrderRepository : zależy od abstrakcji
    OrderRepository <|.. MySqlOrderRepository
    OrderRepository <|.. InMemoryOrderRepository
```

## Example

### Problem - logika biznesowa zależy od konkretnej bazy

```js
// Low-level detail
class MySqlDatabase {
  insert(table, row) {
    console.log(`MySQL: INSERT INTO ${table}`, row);
  }
}

// High-level policy depends directly on the detail
class OrderService {
  constructor() {
    this.database = new MySqlDatabase();
  }
  placeOrder(order) {
    if (order.total <= 0) {
      throw new Error("Order total must be positive");
    }
    this.database.insert("orders", order);
  }
}

new OrderService().placeOrder({ id: 1, total: 120 });

// Switching to another storage means editing OrderService.
// Testing the "total must be positive" rule needs a real database.
```

### Solution - obie strony zależą od abstrakcji

```js
// Abstraction owned by the high-level module: "something with save(order)"

// High-level policy depends only on the abstraction
class OrderService {
  constructor(orderRepository) {
    this.orderRepository = orderRepository;
  }
  placeOrder(order) {
    if (order.total <= 0) {
      throw new Error("Order total must be positive");
    }
    this.orderRepository.save(order);
  }
}

// Details implement the abstraction (the dependency arrow is inverted)
class MySqlOrderRepository {
  save(order) {
    console.log("MySQL: INSERT INTO orders", order);
  }
}

class InMemoryOrderRepository {
  constructor() {
    this.orders = [];
  }
  save(order) {
    this.orders.push(order);
  }
}

// Production wiring
new OrderService(new MySqlOrderRepository()).placeOrder({ id: 1, total: 120 });

// Test wiring: the same service, no database needed
const repository = new InMemoryOrderRepository();
new OrderService(repository).placeOrder({ id: 2, total: 80 });
console.log({ saved: repository.orders.length });
```

## Resources

- <https://stackoverflow.com/questions/5349003/dependency-inversion-principle-in-javascript>
- <https://www.tutorialsteacher.com/ioc/dependency-inversion-principle>
- <https://en.wikipedia.org/wiki/Dependency_inversion_principle>
- <https://martinfowler.com/articles/injection.html>
