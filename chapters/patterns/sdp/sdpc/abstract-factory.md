# Software Design Patterns / Creational / Abstract-factory

> PL: Fabryka abstrakcyjna

<img src="images/icons/factory.svg" class="pattern-logo">

## Preview 🎉

- <a href="./demo/abstract-factory/">demo/abstract-factory</a>

## Description

**Abstract Factory** to wzorzec kreacyjny, który tworzy całe _rodziny
powiązanych obiektów_ bez wskazywania ich konkretnych klas. Każda fabryka
odpowiada jednej rodzinie (np. jasny motyw, ciemny motyw) i ma po jednej
metodzie na każdy rodzaj produktu (`createButton()`, `createInput()`).

Klient dostaje fabrykę i prosi ją o produkty. Nie wie, z której rodziny
pochodzą, ale ma gwarancję, że do siebie pasują: ciemna fabryka nigdy nie wyda
jasnego pola obok ciemnego przycisku. Zmiana całej rodziny to podmiana jednego
obiektu fabryki.

- Use Cases (kiedy stosować)
  - Produkty występują w wariantach, które muszą do siebie pasować: motywy UI,
    kontrolki dla różnych platform, sterowniki dla różnych baz danych.
  - Kod klienta nie powinien zależeć od konkretnych klas produktów.
  - Ten sam warunek (`theme === "dark"`) powtarza się przy tworzeniu wielu
    obiektów.
- Pros
  - Spójność: produkty z jednej fabryki zawsze tworzą komplet.
  - Decyzja o wariancie zapada w jednym miejscu, a nie przy każdym `new`.
  - [Open-Closed Principle](chapters/patterns/solid/open-closed-principle.md):
    nowa rodzina to nowa fabryka, klient zostaje bez zmian.
- Cons
  - Dużo klas i interfejsów nawet dla prostego przypadku.
  - Dodanie nowego _rodzaju_ produktu (np. `createCheckbox()`) wymaga zmiany
    wszystkich fabryk.

### Abstract Factory vs Factory Method

- [Factory Method](chapters/patterns/sdp/sdpc/factory-method.md) tworzy
  **jeden** produkt i przesuwa decyzję do podklasy.
- **Abstract Factory** tworzy **rodzinę** produktów; jej metody to często
  właśnie metody wytwórcze.
- Prosta [Factory](chapters/patterns/sdp/sdpc/factory.md) wystarczy, gdy
  produktów nie trzeba dobierać w komplety.

## Diagram

```mermaid
classDiagram
    class ThemeFactory {
        <<interface>>
        +createButton()
        +createInput()
    }
    class LightThemeFactory {
        +createButton()
        +createInput()
    }
    class DarkThemeFactory {
        +createButton()
        +createInput()
    }
    class Client
    Client --> ThemeFactory : prosi o produkty
    ThemeFactory <|.. LightThemeFactory
    ThemeFactory <|.. DarkThemeFactory
    LightThemeFactory ..> LightButton : tworzy
    LightThemeFactory ..> LightInput : tworzy
    DarkThemeFactory ..> DarkButton : tworzy
    DarkThemeFactory ..> DarkInput : tworzy
```

## Example

### Problem - klient sam dobiera klasy i może pomieszać rodziny

```js
class LightButton {
  render() {
    return "[ light button ]";
  }
}

class DarkButton {
  render() {
    return "[ dark button ]";
  }
}

class LightInput {
  render() {
    return "| light input |";
  }
}

class DarkInput {
  render() {
    return "| dark input |";
  }
}

// The client knows every concrete class and repeats the same condition
function renderForm(theme) {
  const button = theme === "dark" ? new DarkButton() : new LightButton();
  const input = theme === "dark" ? new LightInput() : new LightInput(); // bug!
  return `${input.render()} ${button.render()}`;
}

console.log(renderForm("light"));
console.log(renderForm("dark")); // light input next to a dark button
```

### Solution - fabryka wydaje komplet pasujących produktów

```js
class LightButton {
  render() {
    return "[ light button ]";
  }
}

class DarkButton {
  render() {
    return "[ dark button ]";
  }
}

class LightInput {
  render() {
    return "| light input |";
  }
}

class DarkInput {
  render() {
    return "| dark input |";
  }
}

// Each factory creates a whole family of matching products
class LightThemeFactory {
  createButton() {
    return new LightButton();
  }
  createInput() {
    return new LightInput();
  }
}

class DarkThemeFactory {
  createButton() {
    return new DarkButton();
  }
  createInput() {
    return new DarkInput();
  }
}

// The client depends only on the factory interface
function renderForm(factory) {
  const button = factory.createButton();
  const input = factory.createInput();
  return `${input.render()} ${button.render()}`;
}

console.log(renderForm(new LightThemeFactory()));
console.log(renderForm(new DarkThemeFactory()));
```

## Resources

- 🚀 <https://refactoring.guru/design-patterns/abstract-factory>
- <https://www.dofactory.com/javascript/abstract-factory-design-pattern>
- <https://en.wikipedia.org/wiki/Abstract_factory_pattern>
- PL: <https://lukasz-socha.pl/php/wzorce-projektowe-cz-5-abstract-factory/> (PHP)
- PL: <http://www.algorytm.org/wzorce-projektowe/fabryka-abstrakcyjna-abstract-factory.html>
