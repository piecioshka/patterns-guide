# Property Pattern

> PL: Właściwość

## Preview 🎉

- <a href="./demo/property/">demo/property</a>

## Description

**Property** (właściwość) wygląda z zewnątrz jak zwykłe pole obiektu, ale
odczyt i zapis przechodzą przez kod, który kontrolujesz. Klient pisze
`product.price = 200`, a obiekt ma szansę sprawdzić wartość, przeliczyć coś
albo odmówić.

W JavaScripcie służą do tego akcesory `get` i `set` (w klasie, w literale
obiektu albo przez `Object.defineProperty`). Getter bez settera daje
właściwość tylko do odczytu, a getter liczący wynik z innych pól daje
właściwość wyliczaną, która nigdy się nie zdezaktualizuje. Prawdziwy stan
najlepiej schować w polu prywatnym (`#price`).

- Use Cases (kiedy stosować)
  - Wartość pola trzeba walidować przy każdym zapisie.
  - Wartość wynika z innych pól (cena brutto, pełne imię i nazwisko).
  - Chcesz dodać logikę do istniejącego pola bez zmiany kodu, który z niego
    korzysta.
  - Pole ma być widoczne, ale tylko do odczytu.
- Pros
  - Obiekt sam pilnuje poprawności swojego stanu (enkapsulacja).
  - Składnia dla klienta zostaje taka sama jak przy zwykłym polu.
  - Wartości wyliczane są zawsze aktualne.
- Cons
  - Przypisanie, które wygląda niewinnie, może rzucić wyjątek albo wykonać
    kosztowną operację.
  - Logika ukryta w akcesorach jest trudniejsza do zauważenia podczas
    debugowania.
  - Gdy kontrola ma objąć dowolne, nieznane z góry pola, lepiej pasuje
    [Proxy](chapters/patterns/sdp/sdps/proxy.md).

## Diagram

```mermaid
sequenceDiagram
    participant Client as Klient
    participant Product as Product
    Client->>Product: product.price = 200
    Note over Product: set price(value) waliduje wartość
    Product-->>Client: zapisano w polu prywatnym
    Client->>Product: product.grossPrice
    Note over Product: get grossPrice() liczy z pola prywatnego
    Product-->>Client: 246
```

## Example

### Problem - publiczne pole bez kontroli

Do pola `price` każdy może wpisać cokolwiek, a cena brutto zapisana obok
przestaje się zgadzać po pierwszej zmianie ceny.

```js
class Product {
  constructor(name, price) {
    this.name = name;
    // A plain public field: anyone can write anything
    this.price = price;
    // A derived value stored separately goes out of date
    this.grossPrice = price * 1.23;
  }
}

const book = new Product("Book", 100);
console.log(book.grossPrice); // 123

book.price = 200;
console.log(book.grossPrice); // 123 (stale)

book.price = -50; // invalid, but accepted
book.price = "free"; // wrong type, also accepted
console.log(book.price * 2); // NaN
```

### Solution - akcesory `get` i `set`

```js
class Product {
  #price = 0;

  constructor(name, price) {
    this.name = name;
    this.price = price; // goes through the setter
  }

  get price() {
    return this.#price;
  }

  // The setter guards every write
  set price(value) {
    if (typeof value !== "number" || value < 0) {
      throw new RangeError(`Invalid price: ${value}`);
    }
    this.#price = value;
  }

  // Computed, read-only property: always up to date
  get grossPrice() {
    return this.#price * 1.23;
  }
}

const book = new Product("Book", 100);
console.log(book.grossPrice); // 123

book.price = 200; // looks like a field, runs the setter
console.log(book.grossPrice); // 246

try {
  book.price = -50;
} catch (error) {
  console.log(error.message); // "Invalid price: -50"
}

console.log(book.price); // 200
```

## Resources

- <https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Functions/get>
- <https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Functions/set>
- <https://en.wikipedia.org/wiki/Property_(programming)>
- PL: <https://lukasz-socha.pl/php/wzorce-projektowe-cz-4-property/> (PHP)
