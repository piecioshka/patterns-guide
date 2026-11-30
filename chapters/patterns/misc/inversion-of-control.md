# Inversion of Control

> PL: Odwrócenie sterowania

## Preview 🎉

- <a href="./demo/inversion-of-control/">demo/inversion-of-control</a>

## Description

**Inversion of Control** (IoC) to zasada, w której to nie Twój kod decyduje,
_kiedy_ coś się wykona. Oddajesz sterowanie komuś innemu: frameworkowi,
kontenerowi albo pętli zdarzeń, a sam dostarczasz tylko fragmenty, które mają
zostać wywołane. Stąd przydomek „Hollywood Principle": _nie dzwoń do nas, my
zadzwonimy do ciebie_.

To właśnie odróżnia framework od biblioteki. Bibliotekę wołasz Ty, a framework
woła Ciebie. Przykłady z codzienności: `addEventListener`, callback
w `Array.prototype.map`, middleware w Express, cykl życia komponentów.
[Dependency Injection](chapters/patterns/misc/dependency-injection.md) to
jedna z form IoC: odwrócone zostaje tworzenie zależności. Podobnie brzmiąca
[Dependency Inversion Principle](chapters/patterns/solid/dependency-inversion-principle.md)
mówi o czymś innym: o kierunku zależności między modułami.

- Use Cases (kiedy stosować)
  - Wspólny przepływ (logowanie, obsługa błędów, transakcje) powtarza się
    wokół wielu operacji.
  - Budujesz framework, system wtyczek albo obsługę zdarzeń
    (patrz [Plugin](chapters/patterns/misc/plugin.md),
    [Observer](chapters/patterns/sdp/sdpb/observer.md)).
  - Chcesz, żeby kod aplikacji opisywał _co_ zrobić, a nie _kiedy_ i _w jakiej
    kolejności_.
- Pros
  - Luźne sprzężenie: kod aplikacji nie zna szczegółów przepływu.
  - Wspólnych kroków nie da się pominąć, bo wykonuje je framework.
  - Łatwo dołożyć nową obsługę bez ruszania istniejącej
    ([Open-Closed Principle](chapters/patterns/solid/open-closed-principle.md)).
- Cons
  - Przepływ jest mniej oczywisty: nie widać go, czytając kod od góry do dołu.
  - Trudniejsze debugowanie (stos wywołań pełen kodu frameworka).
  - Mocniejsze przywiązanie do konwencji konkretnego frameworka.

## Diagram

```mermaid
sequenceDiagram
    participant App as Kod aplikacji
    participant Framework
    App->>Framework: on(action, handler)
    Note over Framework: framework steruje przepływem
    Framework->>Framework: log started
    Framework->>App: handler(data)
    App-->>Framework: result
    Framework->>Framework: log finished
```

## Example

### Problem - kod aplikacji sam steruje przepływem

Każda funkcja musi pamiętać o wszystkich krokach i ich kolejności. Wystarczy,
że ktoś zapomni o logowaniu, i operacje zaczynają zachowywać się różnie.

```js
const library = {
  parse(raw) {
    return JSON.parse(raw);
  },
  log(message) {
    console.log(message);
  },
};

// Application code owns the flow: it must remember every step, in order
function createUser(raw) {
  library.log("createUser: request started");
  const data = library.parse(raw);
  const result = { created: data.name };
  library.log("createUser: request finished");
  return result;
}

function deleteUser(raw) {
  // Somebody forgot the logging steps here
  const data = library.parse(raw);
  return { deleted: data.name };
}

console.log(createUser('{"name":"Piotr"}'));
console.log(deleteUser('{"name":"Piotr"}'));
```

### Solution - framework woła nasz kod

Przepływ jest zapisany raz, w `dispatch()`. Aplikacja tylko rejestruje
funkcje, które framework wywoła we właściwym momencie.

```js
// The framework owns the flow and calls our code at the right moment
class Framework {
  constructor() {
    this.handlers = {};
  }

  on(action, handler) {
    this.handlers[action] = handler;
  }

  dispatch(action, raw) {
    console.log(`${action}: request started`);
    const result = this.handlers[action](JSON.parse(raw));
    console.log(`${action}: request finished`);
    return result;
  }
}

const app = new Framework();

// Application code only says WHAT to do, not WHEN
app.on("createUser", (data) => ({ created: data.name }));
app.on("deleteUser", (data) => ({ deleted: data.name }));

console.log(app.dispatch("createUser", '{"name":"Piotr"}'));
console.log(app.dispatch("deleteUser", '{"name":"Piotr"}'));
```

## Resources

- <https://en.wikipedia.org/wiki/Inversion_of_control>
- <https://martinfowler.com/bliki/InversionOfControl.html>
