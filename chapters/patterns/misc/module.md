# Module Pattern

> PL: Moduł, Literał

## Preview 🎉

- <a href="./demo/module/">demo/module</a>

## Description

**Module** zamyka powiązany kod i dane w jednej jednostce, która wystawia na
zewnątrz tylko wybrane, publiczne API. Reszta (stan, funkcje pomocnicze) zostaje
prywatna i nie zaśmieca wspólnego zakresu.

Najprostszym modułem jest literał obiektu, który grupuje funkcje pod jedną
nazwą, ale nie daje prywatności. Klasyczny wzorzec używa funkcji wywołanej od
razu (IIFE) i domknięcia: zmienne zadeklarowane w środku są niewidoczne z
zewnątrz, a zwrócony literał obiektu jest publicznym interfejsem. Dziś tę samą
rolę pełnią natywne moduły ES (`import` / `export`), ale mechanizm domknięcia
nadal warto rozumieć, bo spotkasz go w starszym kodzie i w skryptach
ładowanych bez bundlera.

- Use Cases (kiedy stosować)
  - Kilka skryptów działa na jednej stronie i nie mogą sobie nadpisywać
    zmiennych.
  - Chcesz ukryć stan i funkcje pomocnicze, a pokazać tylko kilka metod.
  - Potrzebujesz jednego egzemplarza usługi (licznik, koszyk, konfiguracja),
    podobnie jak w [Singleton](chapters/patterns/sdp/sdpc/singleton.md).
- Pros
  - Prawdziwa prywatność dzięki domknięciu.
  - Brak kolizji nazw w zakresie globalnym.
  - Wyraźna granica między publicznym API a szczegółami implementacji.
- Cons
  - Prywatnych funkcji nie da się przetestować ani podmienić z zewnątrz.
  - Metody publiczne i prywatne są definiowane w różny sposób, co utrudnia
    czytanie (to poprawia
    [Revealing Module](chapters/patterns/misc/revealing-module.md)).
  - Moduł z IIFE istnieje w jednym egzemplarzu; gdy potrzebujesz wielu,
    wybierz [Constructor](chapters/patterns/misc/constructor.md) albo fabrykę.

## Diagram

```mermaid
flowchart LR
    Client["Klient"] -->|"increment(), reset(), getCount()"| Api["Publiczne API<br/>(zwrócony literał)"]
    subgraph Module["Moduł (IIFE + domknięcie)"]
        Api --> State["Prywatny stan: count"]
        Api --> Helper["Prywatna funkcja: log()"]
    end
```

## Example

### Problem - wszystko we wspólnym zakresie

Stan licznika leży w tym samym zakresie co reszta kodu strony. Wystarczy, że
inny skrypt użyje tej samej nazwy, i licznik przestaje działać.

```js
// counter.js: state and helpers live in the shared scope
let count = 0;

function increment() {
  count += 1;
  return count;
}

increment();
increment();
console.log({ count }); // { count: 2 }

// analytics.js: another script reuses the same name...
count = "n/a";

// ...and silently breaks the counter
console.log(increment()); // "n/a1"
```

### Solution - prywatny stan i publiczne API

```js
const counter = (function () {
  // Private: not reachable from the outside
  let count = 0;

  function log(action) {
    console.log(`counter: ${action} -> ${count}`);
  }

  // Public API: an object literal
  return {
    increment() {
      count += 1;
      log("increment");
      return count;
    },
    reset() {
      count = 0;
      log("reset");
    },
    getCount() {
      return count;
    },
  };
})();

counter.increment();
counter.increment();

// A new property on the public object does not touch the private state
counter.count = "n/a";

console.log(counter.getCount()); // 2
console.log(counter.increment()); // 3
```

## Resources

- <https://jsmanifest.com/power-of-the-module-pattern-in-javascript/>
- <https://en.wikipedia.org/wiki/Module_pattern>
- <https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Modules>
- PL: <https://frontstack.pl/module-design-pattern/>
