# Memoization Pattern

> PL: Memoizacja (spamiętywanie)

## Preview 🎉

- <a href="./demo/memoization/">demo/memoization</a>

## Description

**Memoization** to technika optymalizacji: funkcja zapamiętuje wynik dla
danych argumentów i przy kolejnym wywołaniu z tymi samymi argumentami oddaje
go z pamięci podręcznej, zamiast liczyć od nowa. Płacisz pamięcią za czas.

Działa tylko dla funkcji czystych, czyli takich, które dla tych samych
argumentów zawsze zwracają to samo i nie mają efektów ubocznych. Zwykle
realizuje się ją funkcją wyższego rzędu `memoize(fn)`, która opakowuje
oryginał i trzyma wyniki w `Map`. Kluczem jest argument; przy wielu
argumentach albo obiektach trzeba zdecydować, jak zbudować klucz (np.
`JSON.stringify(args)`).

- Use Cases (kiedy stosować)
  - Kosztowne obliczenia powtarzane dla tych samych danych (rekurencja,
    parsowanie, formatowanie).
  - Wartości pochodne w interfejsie, liczone przy każdym renderze.
  - Algorytmy z nakładającymi się podproblemami (programowanie dynamiczne).
- Pros
  - Duże przyspieszenie przy powtarzających się wywołaniach.
  - Oryginalna funkcja zostaje bez zmian, pamięć podręczna jest dokładana z
    zewnątrz (tak jak w [Decorator](chapters/patterns/sdp/sdps/decorator.md)).
  - Kod klienta się nie zmienia: woła funkcję tak samo jak wcześniej.
- Cons
  - Pamięć podręczna rośnie bez ograniczeń, jeśli nie dodasz limitu albo
    czyszczenia.
  - Dla funkcji z efektami ubocznymi albo zależnych od czasu daje błędne
    wyniki.
  - Obiekty jako argumenty są porównywane po referencji, więc dwa identyczne
    obiekty to dwa różne klucze.
  - Dla tanich funkcji narzut na obsługę pamięci podręcznej przewyższa zysk.

## Diagram

```mermaid
flowchart TD
    Call["Wywołanie fn(arg)"] --> Check{"Wynik dla arg jest w cache?"}
    Check -->|"tak"| Hit["Zwróć wynik z cache"]
    Check -->|"nie"| Compute["Policz wynik"]
    Compute --> Store["Zapisz w cache"]
    Store --> Result["Zwróć wynik"]
```

## Example

### Problem - te same obliczenia w kółko

Rekurencyjny ciąg Fibonacciego liczy te same podproblemy setki tysięcy razy, a
ponowne pytanie o tę samą wartość kosztuje dokładnie tyle samo.

```js
let calls = 0;

// Pure but expensive: the same subproblems are solved again and again
function fibonacci(n) {
  calls += 1;
  if (n < 2) {
    return n;
  }
  return fibonacci(n - 1) + fibonacci(n - 2);
}

console.log(fibonacci(25)); // 75025
console.log({ calls }); // { calls: 242785 }

// The same question asked again costs exactly the same
calls = 0;
console.log(fibonacci(25)); // 75025
console.log({ calls }); // { calls: 242785 }
```

### Solution - funkcja `memoize` z pamięcią podręczną

```js
// Wraps a pure function and remembers the results per argument
function memoize(fn) {
  const cache = new Map();

  return function (arg) {
    if (cache.has(arg)) {
      return cache.get(arg);
    }
    const result = fn(arg);
    cache.set(arg, result);
    return result;
  };
}

let calls = 0;

const fibonacci = memoize(function (n) {
  calls += 1;
  if (n < 2) {
    return n;
  }
  // Recursive calls go through the memoized version
  return fibonacci(n - 1) + fibonacci(n - 2);
});

console.log(fibonacci(25)); // 75025
console.log({ calls }); // { calls: 26 }

// The same question asked again is answered from the cache
calls = 0;
console.log(fibonacci(25)); // 75025
console.log({ calls }); // { calls: 0 }
```

## Resources

- <https://en.wikipedia.org/wiki/Memoization>
- PL: <https://www.nafrontendzie.pl/wzorzec-memoization-javascript>
