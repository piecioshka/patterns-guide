# Revealing Module Pattern - IIFE

> PL: Moduł odkrywający

## Preview 🎉

- <a href="./demo/revealing-module/">demo/revealing-module</a>

## Description

**Revealing Module** to odmiana wzorca
[Module](chapters/patterns/misc/module.md). Wszystkie funkcje i zmienne
definiujesz jako prywatne, wewnątrz funkcji wywołanej od razu (IIFE, czyli
Immediately Invoked Function Expression), a na samym końcu zwracasz literał
obiektu, który "odkrywa" tylko te z nich, które mają być publiczne.

Różnica względem klasycznego modułu jest drobna, ale wygodna: każda funkcja
jest zapisana tak samo, funkcje wołają się nawzajem po nazwie (bez `this`), a
całe publiczne API widać w jednej linii `return`.

- Use Cases (kiedy stosować)
  - Skrypt ładowany zwykłym tagiem `<script>`, bez modułów ES i bundlera.
  - Moduł, którego metody są przekazywane dalej jako callbacki (nie gubią
    `this`, bo go nie używają).
  - Chcesz jednym spojrzeniem zobaczyć, co moduł udostępnia.
- Pros
  - Spójny zapis funkcji publicznych i prywatnych.
  - Publiczne API zebrane w jednym miejscu, na końcu modułu.
  - Zmiana widoczności funkcji to dopisanie albo usunięcie jednej nazwy w
    `return`.
- Cons
  - Podmiana metody na zwróconym obiekcie nie zmienia zachowania wnętrza:
    funkcje prywatne dalej wołają oryginał, więc moduł trudniej łatać i mockować.
  - Jak każdy moduł z IIFE istnieje w jednym egzemplarzu.
  - W nowym kodzie tę rolę lepiej pełnią moduły ES (`export`).

## Diagram

```mermaid
flowchart TB
    subgraph IIFE["IIFE: zakres prywatny"]
        Currency["currency"]
        Round["round()"]
        Format["format()"]
        FormatAll["formatAll()"]
        FormatAll --> Format
        Format --> Round
        Format --> Currency
    end
    Return["return { format, formatAll }"]
    Format -.->|"odkryta"| Return
    FormatAll -.->|"odkryta"| Return
    Client["Klient"] --> Return
```

## Example

### Problem - metody publiczne zależne od `this`

W klasycznym module metody publiczne żyją w zwracanym literale, więc do
sąsiedniej metody muszą sięgać przez `this`. Po przekazaniu metody dalej
(destrukturyzacja, callback) `this` wskazuje na coś innego i kod się wysypuje.

```js
// Classic module: public methods are defined inside the returned literal
const priceFormatter = (function () {
  const currency = "PLN";

  return {
    format(value) {
      return `${value.toFixed(2)} ${currency}`;
    },
    // A public method has to reach its sibling through "this"
    formatAll(values) {
      return values.map((value) => this.format(value));
    },
  };
})();

console.log(priceFormatter.formatAll([10, 2.5])); // works

// Passing the method around loses "this"
const { formatAll } = priceFormatter;

try {
  formatAll([10, 2.5]);
} catch (error) {
  console.log(error.message); // "this.format is not a function"
}
```

### Solution - wszystko prywatne, na końcu odkrywamy API

```js
const priceFormatter = (function () {
  const currency = "PLN";

  // Everything is defined as a private function...
  function round(value) {
    return value.toFixed(2);
  }

  function format(value) {
    return `${round(value)} ${currency}`;
  }

  // ...so functions call each other directly, without "this"
  function formatAll(values) {
    return values.map(format);
  }

  // ...and the last statement reveals what is public
  return { format, formatAll };
})();

console.log(priceFormatter.format(10)); // "10.00 PLN"
console.log(priceFormatter.formatAll([10, 2.5]));

// Passing the function around is safe
const { formatAll } = priceFormatter;
console.log(formatAll([99.999])); // ["100.00 PLN"]

console.log(priceFormatter.round); // undefined (private)
```

## Resources

- <https://addyosmani.com/resources/essentialjsdesignpatterns/book/>
- <https://developer.mozilla.org/en-US/docs/Glossary/IIFE>
- <https://en.wikipedia.org/wiki/Immediately_invoked_function_expression>
