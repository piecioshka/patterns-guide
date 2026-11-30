# Software Design Patterns / Structural / Decorator

> PL: Dekorator

## Preview 🎉

- <a href="./demo/decorator/">demo/decorator</a>
- PL: <https://github.com/piecioshka/poj-lab-7> (Java)

## Description

**Decorator** to wzorzec strukturalny, który dokłada obiektowi nowe zachowanie
przez _opakowanie_ go w inny obiekt o tym samym interfejsie. Dekorator
przekazuje wywołanie do opakowanego obiektu i dodaje coś od siebie przed lub po.

Ponieważ dekorator wygląda z zewnątrz tak samo jak oryginał, opakowania można
nakładać jedno na drugie, w dowolnej kolejności i liczbie, i to w trakcie
działania programu. Dziedziczenie tego nie potrafi: każda kombinacja dodatków
wymagałaby osobnej podklasy.

W JavaScripcie dekoratorem bywa też zwykła funkcja wyższego rzędu, która
przyjmuje funkcję i zwraca jej wzbogaconą wersję (np. z logowaniem albo
[memoizacją](chapters/patterns/misc/memoization.md)).

- Use Cases (kiedy stosować)
  - Opcjonalne dodatki, które można dowolnie łączyć: logowanie, cache,
    autoryzacja, kompresja, ponawianie zapytań.
  - Rozszerzenie obiektu, którego klasy nie możesz albo nie chcesz zmieniać.
  - Liczba podklas rośnie z każdą nową kombinacją cech.
- Pros
  - Zachowanie składane w trakcie działania zamiast na sztywno w hierarchii klas.
  - [Single Responsibility Principle](chapters/patterns/solid/single-responsibility-principle.md):
    każdy dodatek to jedna mała klasa.
  - [Open-Closed Principle](chapters/patterns/solid/open-closed-principle.md):
    nowy dodatek nie dotyka istniejącego kodu.
- Cons
  - Dużo małych obiektów; stos opakowań trudniej debugować.
  - Kolejność nakładania bywa istotna i łatwo o pomyłkę.
  - Dekorator musi odtworzyć cały interfejs opakowanego obiektu.

### Decorator vs Proxy

- **Decorator** _dodaje_ zachowanie, a o składaniu opakowań decyduje klient.
- [Proxy](chapters/patterns/sdp/sdps/proxy.md) _kontroluje dostęp_ do obiektu
  i zwykle samo zarządza jego cyklem życia.

## Diagram

```mermaid
classDiagram
    class Beverage {
        <<interface>>
        +getCost() number
        +getDescription() string
    }
    class Coffee {
        +getCost() number
        +getDescription() string
    }
    class MilkDecorator {
        +getCost() number
        +getDescription() string
    }
    class SyrupDecorator {
        +getCost() number
        +getDescription() string
    }
    Beverage <|.. Coffee
    Beverage <|.. MilkDecorator
    Beverage <|.. SyrupDecorator
    MilkDecorator o-- Beverage : opakowuje
    SyrupDecorator o-- Beverage : opakowuje
```

## Example

### Problem - osobna podklasa na każdą kombinację dodatków

```js
class Coffee {
  getCost() {
    return 8;
  }
  getDescription() {
    return "coffee";
  }
}

// Every combination of extras needs its own subclass
class CoffeeWithMilk extends Coffee {
  getCost() {
    return super.getCost() + 2;
  }
  getDescription() {
    return `${super.getDescription()} + milk`;
  }
}

class CoffeeWithMilkAndSyrup extends CoffeeWithMilk {
  getCost() {
    return super.getCost() + 3;
  }
  getDescription() {
    return `${super.getDescription()} + syrup`;
  }
}

const coffee = new CoffeeWithMilkAndSyrup();
console.log({ order: coffee.getDescription(), cost: coffee.getCost() });

// Syrup without milk? Double milk? Another subclass each time...
```

### Solution - dodatki jako opakowania o tym samym interfejsie

```js
class Coffee {
  getCost() {
    return 8;
  }
  getDescription() {
    return "coffee";
  }
}

// A decorator has the same interface as the object it wraps
class MilkDecorator {
  constructor(coffee) {
    this.coffee = coffee;
  }
  getCost() {
    return this.coffee.getCost() + 2;
  }
  getDescription() {
    return `${this.coffee.getDescription()} + milk`;
  }
}

class SyrupDecorator {
  constructor(coffee) {
    this.coffee = coffee;
  }
  getCost() {
    return this.coffee.getCost() + 3;
  }
  getDescription() {
    return `${this.coffee.getDescription()} + syrup`;
  }
}

// Extras are stacked at runtime, in any order and any number
const withSyrup = new SyrupDecorator(new Coffee());
const doubleMilk = new MilkDecorator(new MilkDecorator(new Coffee()));

console.log({ order: withSyrup.getDescription(), cost: withSyrup.getCost() });
console.log({ order: doubleMilk.getDescription(), cost: doubleMilk.getCost() });
```

## Resources

- 🚀 <https://refactoring.guru/design-patterns/decorator>
- <https://jsmanifest.com/decorators-in-javascript/>
- <https://www.dofactory.com/javascript/decorator-design-pattern>
- <https://addyosmani.com/resources/essentialjsdesignpatterns/book/#decoratorpatternjavascript>
- <https://en.wikipedia.org/wiki/Decorator_pattern>
- PL: <http://www.algorytm.org/wzorce-projektowe/dekorator-decorator.html>
- PL: <https://pl.wikipedia.org/wiki/Dekorator_(wzorzec_projektowy)>
