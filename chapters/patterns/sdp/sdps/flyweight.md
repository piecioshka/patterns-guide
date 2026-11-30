# Software Design Patterns / Structural / Flyweight

> PL: Pyłek

## Preview 🎉

- <a href="./demo/flyweight/">demo/flyweight</a>

## Description

**Flyweight** to wzorzec strukturalny, który oszczędza pamięć przez
_współdzielenie_ powtarzalnej części stanu między wieloma obiektami. Zamiast
trzymać te same ciężkie dane w tysiącach kopii, wyciągamy je do jednego obiektu
(pyłka), a pozostałe obiekty przechowują tylko referencję do niego.

Stan obiektu dzieli się na dwie części:

- **wewnętrzny** (intrinsic) - wspólny dla wielu obiektów i niezmienny, np.
  nazwa gatunku, kolor, tekstura; trafia do pyłka,
- **zewnętrzny** (extrinsic) - unikalny dla każdego egzemplarza, np. pozycja
  `x`, `y`; zostaje w obiekcie kontekstu albo jest przekazywany w argumentach.

Pyłki wydaje fabryka z pamięcią podręczną: jeśli pyłek o danym kluczu już
istnieje, zwraca go zamiast tworzyć nowy.

- Use Cases (kiedy stosować)
  - Program tworzy ogromną liczbę podobnych obiektów: cząsteczki, kafelki mapy,
    drzewa w grze, znaki w edytorze tekstu, wiersze dużej tabeli.
  - Większość stanu tych obiektów się powtarza i da się ją wydzielić.
  - Zużycie pamięci jest realnym, zmierzonym problemem.
- Pros
  - Wyraźnie mniejsze zużycie pamięci przy dużej liczbie obiektów.
  - Mniej pracy dla garbage collectora.
- Cons
  - Bardziej skomplikowany kod: stan rozbity na dwa miejsca.
  - Pyłek musi być niezmienny - zmiana w jednym miejscu uderza we wszystkich,
    którzy go współdzielą.
  - Bez zmierzonego problemu z pamięcią to przedwczesna optymalizacja
    ([YAGNI](chapters/patterns/misc/you-arent-gonna-need-it.md)).

## Diagram

```mermaid
classDiagram
    class Tree {
        +x
        +y
        +type
    }
    class TreeType {
        <<flyweight>>
        +name
        +color
        +texture
    }
    class TreeTypeFactory {
        -types
        +getType(name, color) TreeType
    }
    Tree --> TreeType : współdzieli
    TreeTypeFactory o-- TreeType : cache
```

## Example

### Problem - każde drzewo trzyma własną kopię ciężkich danych

```js
class Tree {
  constructor(x, y, name, color) {
    this.x = x;
    this.y = y;
    this.name = name;
    this.color = color;
    // Heavy data, identical for every tree of the same kind
    this.texture = new Array(1000).fill(`${name}-${color}`);
  }
}

const forest = [];

for (let i = 0; i < 1000; i++) {
  const name = i % 2 === 0 ? "oak" : "pine";
  forest.push(new Tree(i, i * 2, name, "green"));
}

const textures = new Set(forest.map((tree) => tree.texture));
console.log({ trees: forest.length, textures: textures.size });

// 1000 trees keep 1000 copies of a texture, although there are only 2 kinds
```

### Solution - wspólny stan wydzielony do współdzielonego pyłka

```js
// Flyweight: shared (intrinsic) state, the same for many trees
class TreeType {
  constructor(name, color) {
    this.name = name;
    this.color = color;
    this.texture = new Array(1000).fill(`${name}-${color}`);
  }
}

// The factory hands out an existing flyweight instead of creating a new one
class TreeTypeFactory {
  constructor() {
    this.types = new Map();
  }
  getType(name, color) {
    const key = `${name}:${color}`;
    if (!this.types.has(key)) {
      this.types.set(key, new TreeType(name, color));
    }
    return this.types.get(key);
  }
}

// Context: unique (extrinsic) state plus a reference to the flyweight
class Tree {
  constructor(x, y, type) {
    this.x = x;
    this.y = y;
    this.type = type;
  }
}

const factory = new TreeTypeFactory();
const forest = [];

for (let i = 0; i < 1000; i++) {
  const name = i % 2 === 0 ? "oak" : "pine";
  forest.push(new Tree(i, i * 2, factory.getType(name, "green")));
}

const textures = new Set(forest.map((tree) => tree.type.texture));
console.log({ trees: forest.length, textures: textures.size });
```

## Resources

- 🚀 <https://refactoring.guru/design-patterns/flyweight>
- <https://www.dofactory.com/javascript/flyweight-design-pattern>
- <https://addyosmani.com/resources/essentialjsdesignpatterns/book/#detailflyweight>
- PL: <http://www.algorytm.org/wzorce-projektowe/pylek-flyweight.html>
- PL: <https://frontstack.pl/flyweight-design-pattern/>
