# Software Design Patterns / Behavioral / Visitor

> PL: Odwiedzający

## Preview 🎉

- <a href="./demo/visitor/">demo/visitor</a>

## Description

**Odwiedzający** to wzorzec behawioralny, który oddziela operacje od
obiektów, na których są wykonywane. Zamiast dopisywać kolejne metody do każdej
klasy w hierarchii, całą operację zamykasz w osobnym obiekcie
(odwiedzającym), który ma po jednej metodzie dla każdego typu elementu.

Element udostępnia tylko metodę `accept(visitor)` i w niej woła właściwą
metodę odwiedzającego, np. `visitor.visitCircle(this)`. Ta sztuczka nazywa
się **double dispatch**: o tym, jaki kod się wykona, decyduje zarówno typ
elementu, jak i typ odwiedzającego. Tak działają narzędzia pracujące na
drzewie składni (AST), np. Babel i ESLint.

- Use Cases (kiedy stosować)
  - Stabilny zestaw klas (figury, węzły drzewa składni, elementy dokumentu),
    do którego często dochodzą nowe operacje.
  - Operacja nie pasuje do odpowiedzialności klasy (eksport, raport,
    walidacja).
  - Przejście po złożonej strukturze, np. drzewie
    [Composite](chapters/patterns/sdp/sdps/composite.md), z różnym kodem dla
    różnych typów węzłów.
- Pros
  - [Open-Closed Principle](chapters/patterns/solid/open-closed-principle.md) -
    nowa operacja to nowy odwiedzający, bez zmian w elementach.
  - [Single Responsibility Principle](chapters/patterns/solid/single-responsibility-principle.md) -
    cała operacja jest w jednej klasie, a nie rozsiana po hierarchii.
  - Odwiedzający może zbierać stan w trakcie przechodzenia po strukturze.
- Cons
  - Nowy typ elementu wymusza zmianę wszystkich odwiedzających.
  - Odwiedzający potrzebuje dostępu do pól elementów, co osłabia hermetyzację.
  - Double dispatch jest mało intuicyjny dla osób, które nie znają wzorca.

## Diagram

```mermaid
classDiagram
    class Shape {
        <<interface>>
        +accept(visitor)
    }
    class Circle
    class Rectangle
    class Visitor {
        <<interface>>
        +visitCircle(circle)
        +visitRectangle(rectangle)
    }
    class AreaVisitor
    class DescriptionVisitor
    class PerimeterVisitor
    Shape <|.. Circle
    Shape <|.. Rectangle
    Visitor <|.. AreaVisitor
    Visitor <|.. DescriptionVisitor
    Visitor <|.. PerimeterVisitor
    Shape --> Visitor : accept woła visit
```

## Example

### Problem - każda nowa operacja zmienia wszystkie klasy

```js
class Circle {
  constructor(radius) {
    this.radius = radius;
  }
  area() {
    return Math.PI * this.radius ** 2;
  }
  describe() {
    return `Circle with radius ${this.radius}`;
  }
}

class Rectangle {
  constructor(width, height) {
    this.width = width;
    this.height = height;
  }
  area() {
    return this.width * this.height;
  }
  describe() {
    return `Rectangle ${this.width}x${this.height}`;
  }
}

const shapes = [new Circle(1), new Rectangle(2, 3)];

shapes.forEach((shape) => {
  console.log(shape.describe(), shape.area().toFixed(2));
});

// Every new operation (perimeter, export to SVG, ...) = edit EVERY shape class.
// The shapes collect code that has nothing to do with geometry.
```

### Solution - operacje w odwiedzających

```js
// Elements: the only thing they know is how to accept a visitor.
class Circle {
  constructor(radius) {
    this.radius = radius;
  }
  accept(visitor) {
    return visitor.visitCircle(this);
  }
}

class Rectangle {
  constructor(width, height) {
    this.width = width;
    this.height = height;
  }
  accept(visitor) {
    return visitor.visitRectangle(this);
  }
}

// Visitors: one class per operation, one method per element type.
class AreaVisitor {
  visitCircle(circle) {
    return Math.PI * circle.radius ** 2;
  }
  visitRectangle(rectangle) {
    return rectangle.width * rectangle.height;
  }
}

class DescriptionVisitor {
  visitCircle(circle) {
    return `Circle with radius ${circle.radius}`;
  }
  visitRectangle(rectangle) {
    return `Rectangle ${rectangle.width}x${rectangle.height}`;
  }
}

// A new operation = a new visitor, the shape classes stay untouched.
class PerimeterVisitor {
  visitCircle(circle) {
    return 2 * Math.PI * circle.radius;
  }
  visitRectangle(rectangle) {
    return 2 * (rectangle.width + rectangle.height);
  }
}

const shapes = [new Circle(1), new Rectangle(2, 3)];
const visitors = [
  new DescriptionVisitor(),
  new AreaVisitor(),
  new PerimeterVisitor(),
];

shapes.forEach((shape) => {
  const [description, area, perimeter] = visitors.map((visitor) =>
    shape.accept(visitor),
  );
  console.log(description, area.toFixed(2), perimeter.toFixed(2));
});
```

Figury mają już tylko `accept()`. Obwód doszedł jako `PerimeterVisitor`,
bez dotykania klas `Circle` i `Rectangle`.

## Resources

- 🚀 <https://refactoring.guru/design-patterns/visitor>
- <https://www.dofactory.com/javascript/visitor-design-pattern>
- <https://en.wikipedia.org/wiki/Visitor_pattern>
