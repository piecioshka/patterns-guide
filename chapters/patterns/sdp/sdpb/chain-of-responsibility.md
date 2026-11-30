# Software Design Patterns / Behavioral / Chain of Responsibility

> PL: Łańcuch odpowiedzialności

## Preview 🎉

- <a href="./demo/chain-of-responsibility/">demo/chain-of-responsibility</a>

## Description

**Łańcuch odpowiedzialności** to wzorzec behawioralny, w którym żądanie
wędruje przez kolejne obiekty obsługi (ogniwa). Każde ogniwo decyduje: albo
obsługuje żądanie i kończy sprawę, albo przekazuje je następnemu. Nadawca nie
wie, kto ostatecznie zareaguje - zna tylko początek łańcucha.

Dzięki temu jedna rozrośnięta funkcja z serią warunków zamienia się w kilka
małych klas, z których każda sprawdza jedną rzecz. Kolejność i skład łańcucha
ustalasz przy jego budowaniu, a nie w kodzie warunków. Tak działają
middleware'y w Express czy propagacja zdarzeń w DOM (bubbling).

- Use Cases (kiedy stosować)
  - Walidacja i autoryzacja żądania w kilku niezależnych krokach (middleware).
  - Kilka obiektów może obsłużyć żądanie, a który to zrobi, okazuje się
    dopiero w trakcie działania programu.
  - Kolejność kroków ma być konfigurowalna (dodawanie, usuwanie, przestawianie).
- Pros
  - [Single Responsibility Principle](chapters/patterns/solid/single-responsibility-principle.md) -
    każde ogniwo robi jedną rzecz.
  - [Open-Closed Principle](chapters/patterns/solid/open-closed-principle.md) -
    nowe ogniwo dodajesz bez zmiany pozostałych.
  - Nadawca nie jest związany z konkretnym odbiorcą.
- Cons
  - Żądanie może przejść przez cały łańcuch i nie zostać przez nikogo obsłużone.
  - Trudniej prześledzić przepływ: trzeba wiedzieć, jak łańcuch został złożony.
  - Zapomniane przekazanie żądania dalej po cichu ucina resztę łańcucha.

## Diagram

```mermaid
flowchart LR
    Client([Client]) --> Auth[AuthHandler]
    Auth -->|next| Role[RoleHandler]
    Role -->|next| Body[BodyHandler]
    Body --> Ok([200 OK])
    Auth -.-> E401([401 Unauthorized])
    Role -.-> E403([403 Forbidden])
    Body -.-> E400([400 Bad Request])
```

Każde ogniwo albo przerywa łańcuch własną odpowiedzią (linia przerywana),
albo przekazuje żądanie do następnego.

## Example

### Problem - jedna funkcja zna wszystkie reguły

```js
function handleRequest(request) {
  if (!request.user) {
    return "401 Unauthorized";
  }
  if (request.user.role !== "admin") {
    return "403 Forbidden";
  }
  if (!request.body) {
    return "400 Bad Request";
  }
  return "200 OK";
}

console.log(handleRequest({}));
console.log(handleRequest({ user: { role: "guest" } }));
console.log(handleRequest({ user: { role: "admin" } }));
console.log(handleRequest({ user: { role: "admin" }, body: "Hello" }));

// Every new check (rate limit, CSRF token, ...) means editing this function.
// How to add, remove or reorder checks without touching the others?
```

Każda nowa reguła to edycja tej samej funkcji, a zmiana kolejności sprawdzeń
wymaga przepisywania warunków.

### Solution - ogniwa przekazują żądanie dalej

```js
class Handler {
  setNext(handler) {
    this.next = handler;
    return handler;
  }
  handle(request) {
    // Pass the request along, the end of the chain means success.
    return this.next ? this.next.handle(request) : "200 OK";
  }
}

class AuthHandler extends Handler {
  handle(request) {
    if (!request.user) {
      return "401 Unauthorized";
    }
    return super.handle(request);
  }
}

class RoleHandler extends Handler {
  handle(request) {
    if (request.user.role !== "admin") {
      return "403 Forbidden";
    }
    return super.handle(request);
  }
}

class BodyHandler extends Handler {
  handle(request) {
    if (!request.body) {
      return "400 Bad Request";
    }
    return super.handle(request);
  }
}

// The order of checks is configuration, not code.
const chain = new AuthHandler();
chain.setNext(new RoleHandler()).setNext(new BodyHandler());

console.log(chain.handle({})); // '401 Unauthorized'
console.log(chain.handle({ user: { role: "guest" } })); // '403 Forbidden'
console.log(chain.handle({ user: { role: "admin" } })); // '400 Bad Request'
console.log(chain.handle({ user: { role: "admin" }, body: "Hello" })); // '200 OK'
```

Nowe sprawdzenie (np. limit zapytań) to nowa klasa i jedno `setNext()` -
istniejące ogniwa pozostają nietknięte.

## Resources

- 🚀 <https://refactoring.guru/design-patterns/chain-of-responsibility>
- <https://en.wikipedia.org/wiki/Chain-of-responsibility_pattern>
