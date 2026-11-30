# Inheritance

> PL: Dziedziczenie

## Preview 🎉

- <a href="./demo/inheritance/">demo/inheritance</a>

## Description

**Inheritance** (dziedziczenie) pozwala zbudować nową klasę na bazie
istniejącej. Klasa pochodna dostaje pola i metody klasy bazowej, a sama
dopisuje tylko to, co ją wyróżnia, albo nadpisuje wybrane zachowanie. Opisuje
relację "jest": pies jest zwierzęciem.

W JavaScripcie dziedziczenie jest prototypowe: obiekt, który nie ma danej
metody, szuka jej w swoim prototypie, potem w prototypie prototypu i tak dalej.
Słowa `class`, `extends` i `super` to wygodny zapis tego łańcucha. Dzięki
nadpisywaniu metod kod klienta może traktować różne obiekty jednakowo
(polimorfizm).

- Use Cases (kiedy stosować)
  - Kilka klas ma wspólny stan i zachowanie, a różni się szczegółami.
  - Między klasami zachodzi prawdziwa relacja "jest" i klasę pochodną można
    podstawić w miejsce bazowej
    ([Liskov Substitution Principle](chapters/patterns/solid/liskov-substitution-principle.md)).
  - Rozszerzasz klasę dostarczoną przez platformę albo framework (`Error`,
    `HTMLElement`).
- Pros
  - Wspólny kod w jednym miejscu
    ([Don't Repeat Yourself](chapters/patterns/misc/dont-repeat-yourself.md)).
  - Polimorfizm: jedna pętla obsługuje obiekty różnych klas.
  - Wbudowane wsparcie w języku (`extends`, `super`, `instanceof`).
- Cons
  - Silne sprzężenie: zmiana w klasie bazowej dotyka wszystkich klas
    pochodnych.
  - Klasa pochodna dostaje wszystko, także metody, których nie potrzebuje.
  - Jeden rodzic na klasę, więc głębokie hierarchie szybko przestają pasować
    do rzeczywistości (patrz
    [Composition over inheritance](chapters/patterns/misc/composition-over-inheritance.md)).

## Diagram

```mermaid
classDiagram
    class Animal {
        +name
        +eat()
        +speak()
    }
    class Dog {
        +speak()
    }
    class Cat {
        +lives
        +speak()
    }
    Animal <|-- Dog : extends
    Animal <|-- Cat : extends
```

## Example

### Problem - ten sam kod w każdej klasie

`Dog` i `Cat` mają identyczny konstruktor i metodę `eat()`. Każdą poprawkę
trzeba powtarzać w obu klasach, a przy trzecim zwierzęciu po raz trzeci.

```js
class Dog {
  constructor(name) {
    this.name = name;
  }
  eat() {
    return `${this.name} is eating`;
  }
  speak() {
    return `${this.name} says: Woof!`;
  }
}

// The same constructor and eat() copied once again
class Cat {
  constructor(name) {
    this.name = name;
  }
  eat() {
    return `${this.name} is eating`;
  }
  speak() {
    return `${this.name} says: Meow!`;
  }
}

console.log(new Dog("Rex").eat());
console.log(new Cat("Tom").eat());

// Every change of eat() has to be repeated in each class
```

### Solution - wspólna klasa bazowa

```js
// Base class: what all animals have in common
class Animal {
  constructor(name) {
    this.name = name;
  }
  eat() {
    return `${this.name} is eating`;
  }
  speak() {
    return `${this.name} makes a sound`;
  }
}

// Subclasses describe only what is different
class Dog extends Animal {
  speak() {
    return `${this.name} says: Woof!`;
  }
}

class Cat extends Animal {
  constructor(name, lives = 9) {
    super(name); // reuse the parent constructor
    this.lives = lives;
  }
  speak() {
    return `${super.speak()}... Meow!`;
  }
}

const animals = [new Dog("Rex"), new Cat("Tom"), new Animal("Generic")];

animals.forEach((animal) => {
  console.log(animal.eat()); // inherited
  console.log(animal.speak()); // overridden (polymorphism)
});

console.log(animals[0] instanceof Animal); // true
```

## Resources

- <https://en.wikipedia.org/wiki/Inheritance_(object-oriented_programming)>
- <https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Inheritance_and_the_prototype_chain>
- <https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Classes/extends>
