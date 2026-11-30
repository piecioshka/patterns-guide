# Liskov Substitution Principle

> PL: Zasada podstawienia Liskov

## Preview 🎉

- <a href="./demo/liskov-substitution-principle/">demo/liskov-substitution-principle</a>

> _„Subtypes must be substitutable for their base types."_ - Robert C. Martin
> (na podstawie pracy Barbary Liskov)

## Description

Litera **L** w [SOLID](https://en.wikipedia.org/wiki/SOLID). Jeśli kod działa
z obiektem klasy bazowej, to musi działać tak samo poprawnie z obiektem każdej
jej podklasy - bez wiedzy o tym, że nastąpiła podmiana. Podklasa może robić
_więcej_, ale nie może łamać obietnic złożonych przez klasę bazową.

Dziedziczenie to więc nie tylko wspólne pola i metody, ale przede wszystkim
wspólny **kontrakt zachowania**. Słowne „X jest Y" nie wystarcza: kwadrat jest
prostokątem w matematyce, ale `Square` nie zachowuje się jak `Rectangle`,
któremu można niezależnie ustawić szerokość i wysokość.

- Use Cases (kiedy stosować)
  - Przy każdym użyciu `extends` oraz przy implementowaniu wspólnego interfejsu.
  - Gdy kod przyjmuje „dowolny obiekt typu X" (kolekcje, wtyczki, strategie).
- Pros
  - Polimorfizm, któremu można ufać: brak przypadków specjalnych u klienta.
  - Testy napisane dla klasy bazowej dają się uruchomić na każdej podklasie.
  - Warunek konieczny dla
    [Open-Closed Principle](chapters/patterns/solid/open-closed-principle.md).
- Cons
  - Wymusza ostrożność przy dziedziczeniu; często właściwym wyjściem jest
    [kompozycja](chapters/patterns/misc/composition-over-inheritance.md) albo
    węższy wspólny interfejs.
  - Kontraktu zachowania nie sprawdzi kompilator ani linter - pilnują go testy.

Typowe sygnały złamania zasady:

- podklasa rzuca wyjątek w metodzie, która w klasie bazowej działa,
- podklasa po cichu ignoruje wywołanie albo zmienia jego znaczenie,
- klient sprawdza `instanceof`, żeby obsłużyć „ten jeden dziwny" podtyp.

## Diagram

```mermaid
classDiagram
    class Shape {
        <<interface>>
        +getArea() number
    }
    class Rectangle {
        +width
        +height
        +getArea() number
    }
    class Square {
        +side
        +getArea() number
    }
    class Client
    Client --> Shape : zna tylko kontrakt
    Shape <|.. Rectangle
    Shape <|.. Square
```

## Example

### Problem - podklasa łamie kontrakt klasy bazowej

Funkcja `resize()` jest poprawna dla każdego prostokąta. Po podstawieniu
kwadratu zwraca inny wynik, choć nic w jej kodzie się nie zmieniło.

```js
class Rectangle {
  setWidth(width) {
    this.width = width;
  }
  setHeight(height) {
    this.height = height;
  }
  getArea() {
    return this.width * this.height;
  }
}

// "A square is a rectangle", so inheritance looks natural...
class Square extends Rectangle {
  setWidth(width) {
    this.width = width;
    this.height = width;
  }
  setHeight(height) {
    this.width = height;
    this.height = height;
  }
}

// Client code written (and tested) for the base class
function resize(rectangle) {
  rectangle.setWidth(5);
  rectangle.setHeight(4);
  return rectangle.getArea(); // every rectangle: 5 * 4 = 20
}

console.log({ rectangle: resize(new Rectangle()) }); // 20
console.log({ square: resize(new Square()) }); // 16, the subclass broke the client
```

### Solution - wspólny kontrakt tylko z tego, co oba typy spełniają

```js
// The shared contract is only what both shapes can really keep: getArea()
class Shape {
  getArea() {
    throw new Error("Not implemented");
  }
}

class Rectangle extends Shape {
  constructor(width, height) {
    super();
    this.width = width;
    this.height = height;
  }
  getArea() {
    return this.width * this.height;
  }
}

class Square extends Shape {
  constructor(side) {
    super();
    this.side = side;
  }
  getArea() {
    return this.side ** 2;
  }
}

// Client code works with any Shape and has no special cases
function describe(shape) {
  return `${shape.constructor.name}: ${shape.getArea()}`;
}

console.log(describe(new Rectangle(5, 4))); // Rectangle: 20
console.log(describe(new Square(4))); // Square: 16
```

## Resources

- <https://stackoverflow.com/questions/56860/what-is-an-example-of-the-liskov-substitution-principle>
- <https://en.wikipedia.org/wiki/Liskov_substitution_principle>
