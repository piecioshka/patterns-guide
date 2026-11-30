# Composition over inheritance

> PL: Kompozycja ponad dziedziczenie

## Preview 🎉

- <a href="./demo/composition-over-inheritance/">demo/composition-over-inheritance</a>

## Description

**Composition over inheritance** to zasada, która radzi budować obiekty z
małych, niezależnych części, zamiast wpinać je w hierarchię klas.
[Dziedziczenie](chapters/patterns/misc/inheritance.md) opisuje, czym obiekt
"jest", a kompozycja opisuje, co obiekt "ma" albo "potrafi".

Hierarchie klas dobrze wyglądają na początku, ale psują się, gdy pojawia się
obiekt pasujący do dwóch gałęzi naraz albo tylko do połowy jednej. Przy
kompozycji każde zachowanie jest osobnym klockiem (funkcją albo obiektem), a
konkretny obiekt dostaje dokładnie te klocki, których potrzebuje. W JavaScripcie
wystarczą do tego funkcje zwracające obiekty i `Object.assign`.

- Use Cases (kiedy stosować)
  - Te same zachowania łączą się w różnych kombinacjach (lata, pływa, loguje,
    zapisuje).
  - Klasa pochodna musiałaby wyłączać albo psuć odziedziczone metody.
  - Hierarchia ma więcej niż 2-3 poziomy i każda zmiana wymaga jej
    przebudowy.
- Pros
  - Luźne sprzężenie: klocki nie wiedzą o sobie nawzajem.
  - Małe części łatwo testować i używać ponownie
    ([Single Responsibility Principle](chapters/patterns/solid/single-responsibility-principle.md)).
  - Obiekt nie dostaje metod, których nie powinien mieć.
  - Zachowanie można dobrać w trakcie działania programu (tak działa
    [Strategy](chapters/patterns/sdp/sdpb/strategy.md)).
- Cons
  - Więcej małych elementów i kodu, który je skleja.
  - `instanceof` przestaje być użyteczny; typ rozpoznaje się po możliwościach
    obiektu.
  - Każdy obiekt ma własne kopie funkcji (przy tysiącach obiektów prototyp
    jest oszczędniejszy).
  - Konflikt nazw między klockami rozstrzyga po cichu kolejność w
    `Object.assign`.

## Diagram

```mermaid
flowchart LR
    canEat["canEat()"]
    canFly["canFly()"]
    canSwim["canSwim()"]
    Duck["createDuck()"]
    Penguin["createPenguin()"]
    canEat --> Duck
    canFly --> Duck
    canSwim --> Duck
    canEat --> Penguin
    canSwim --> Penguin
```

## Example

### Problem - hierarchia, która nie pasuje do rzeczywistości

Kaczka lata i pływa, ale klasa może mieć tylko jednego rodzica, więc `swim()`
trzeba skopiować. Pingwin jest ptakiem, więc dziedziczy `fly()`, którego mieć
nie powinien.

```js
class Animal {
  constructor(name) {
    this.name = name;
  }
  eat() {
    return `${this.name} eats`;
  }
}

class Bird extends Animal {
  fly() {
    return `${this.name} flies`;
  }
}

class Fish extends Animal {
  swim() {
    return `${this.name} swims`;
  }
}

// A duck flies AND swims, but a class has only one parent
class Duck extends Bird {
  swim() {
    return `${this.name} swims`; // copied from Fish
  }
}

// A penguin is a bird, so it inherits fly() it must not have
class Penguin extends Bird {
  fly() {
    throw new Error(`${this.name} cannot fly`);
  }
}

console.log(new Duck("Duck").swim());

try {
  new Penguin("Penguin").fly();
} catch (error) {
  console.log(error.message); // "Penguin cannot fly"
}
```

### Solution - obiekty składane z zachowań

```js
// Small, independent behaviors
const canEat = (state) => ({
  eat: () => `${state.name} eats`,
});

const canFly = (state) => ({
  fly: () => `${state.name} flies`,
});

const canSwim = (state) => ({
  swim: () => `${state.name} swims`,
});

// Objects are assembled from the behaviors they really have
function createDuck(name) {
  const state = { name };
  return Object.assign({}, canEat(state), canFly(state), canSwim(state));
}

function createPenguin(name) {
  const state = { name };
  return Object.assign({}, canEat(state), canSwim(state));
}

const duck = createDuck("Duck");
console.log(duck.eat());
console.log(duck.fly());
console.log(duck.swim());

const penguin = createPenguin("Penguin");
console.log(penguin.swim());
console.log(typeof penguin.fly); // "undefined" (nothing to break)
```

## Talks

- PL: <https://www.youtube.com/watch?v=E_BRt_fqaeA>
  - "Composition over Inheritance - Programowanie funkcyjne w JS"

## Resources

- <https://en.wikipedia.org/wiki/Composition_over_inheritance>
