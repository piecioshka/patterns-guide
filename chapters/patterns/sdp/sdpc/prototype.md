# Software Design Patterns / Creational / Prototype

> PL: Prototyp

## Preview 🎉

- <a href="./demo/prototype/">demo/prototype</a>

## Description

**Prototype** to wzorzec kreacyjny, w którym nowe obiekty powstają przez
_skopiowanie istniejącego_ egzemplarza (prototypu), a nie przez budowanie ich od
zera. Odpowiedzialność za kopiowanie ma sam obiekt: udostępnia metodę `clone()`,
bo tylko on zna wszystkie swoje pola, także te zagnieżdżone.

Klient nie musi wtedy znać ani klasy obiektu, ani jego wnętrza. Bierze gotowy,
skonfigurowany egzemplarz, klonuje go i zmienia tylko to, co ma być inne.

W JavaScripcie prototypy są wbudowane w język: każdy obiekt ma łańcuch
prototypów, do którego deleguje brakujące właściwości, a `Object.create(proto)`
tworzy obiekt z wybranym prototypem. Do głębokiej kopii zwykłych danych służy
`structuredClone()`, ale gubi ono klasę i metody - stąd własne `clone()`.

- Use Cases (kiedy stosować)
  - Tworzenie obiektu od zera jest kosztowne albo wymaga długiej konfiguracji,
    a potrzebujesz wielu podobnych egzemplarzy.
  - Chcesz mieć zestaw gotowych szablonów (presetów) i powielać je z drobnymi
    zmianami.
  - Kod kopiujący nie powinien zależeć od konkretnych klas kopiowanych obiektów.
- Pros
  - Kopiowanie bez wiązania klienta z konkretną klasą i jej polami.
  - Mniej powtarzanego kodu inicjalizującego.
  - Alternatywa dla rozbudowanej hierarchii podklas różniących się konfiguracją.
- Cons
  - Głęboka kopia obiektów z cyklicznymi referencjami, zasobami zewnętrznymi
    albo polami prywatnymi bywa trudna.
  - Łatwo o płytką kopię przez pomyłkę: kopia i oryginał dzielą wtedy
    zagnieżdżone dane.

Gdy obiekt trzeba złożyć krok po kroku, a nie skopiować, lepiej pasuje
[Builder](chapters/patterns/sdp/sdpc/builder.md).

## Diagram

```mermaid
classDiagram
    class Prototype {
        <<interface>>
        +clone() Prototype
    }
    class Invoice {
        +client
        +items
        +createdAt
        +clone() Invoice
    }
    class Client
    Prototype <|.. Invoice
    Client --> Prototype : woła clone()
```

## Example

### Problem - kopiowanie obiektu „z zewnątrz"

Przypisanie kopiuje tylko referencję, a ręczne przepisywanie pól wymaga
znajomości całego wnętrza obiektu i łatwo kończy się płytką kopią.

```js
class Invoice {
  constructor(client, items) {
    this.client = client;
    this.items = items;
    this.createdAt = "2026-01-15";
  }
}

const january = new Invoice("ACME", [{ name: "Hosting", price: 100 }]);

// Attempt 1: assignment copies only the reference
const february = january;
february.items.push({ name: "Domain", price: 50 });
console.log({ januaryItems: january.items.length }); // 2, the original is broken

// Attempt 2: the client copies field by field and must know all of them
const march = new Invoice(january.client, january.items);
console.log({ sameItems: march.items === january.items }); // true, still shared
console.log({ createdAt: march.createdAt }); // what if the date was changed?

// How to copy an object without knowing its internals?
```

### Solution - obiekt sam wie, jak się skopiować

```js
class Invoice {
  constructor(client, items) {
    this.client = client;
    this.items = items;
    this.createdAt = "2026-01-15";
  }

  // The object knows best how to copy itself
  clone() {
    const items = this.items.map((item) => ({ ...item }));
    const copy = new Invoice(this.client, items);
    copy.createdAt = this.createdAt;
    return copy;
  }
}

const january = new Invoice("ACME", [{ name: "Hosting", price: 100 }]);

const february = january.clone();
february.items.push({ name: "Domain", price: 50 });

console.log({ januaryItems: january.items.length }); // 1
console.log({ februaryItems: february.items.length }); // 2
console.log({ isInvoice: february instanceof Invoice }); // true

// JavaScript has prototypes built in: an object can delegate to another one
const template = { currency: "PLN", vat: 23 };
const custom = Object.create(template);
custom.vat = 8;

console.log({ currency: custom.currency, vat: custom.vat }); // PLN, 8
```

## Resources

- 🚀 <https://refactoring.guru/design-patterns/prototype>
- <https://jsmanifest.com/the-prototype-pattern-in-javascript/>
- <https://www.dofactory.com/javascript/prototype-design-pattern>
- <https://addyosmani.com/resources/essentialjsdesignpatterns/book/#prototypepatternjavascript>
- <https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/create>
- <https://developer.mozilla.org/en-US/docs/Web/API/Window/structuredClone>
- PL: <https://lukasz-socha.pl/php/wzorce-projektowe-cz-3-prototype/> (PHP)
