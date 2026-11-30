# Constructor Pattern

> PL: Konstruktor

## Preview 🎉

- <a href="./demo/constructor/">demo/constructor</a>

## Description

**Constructor** to specjalna funkcja, która tworzy nowy obiekt i ustawia jego
stan początkowy. Zamiast składać każdy obiekt ręcznie z literału, opisujesz
przepis raz, a potem wołasz go operatorem `new` tyle razy, ile potrzebujesz
egzemplarzy.

W JavaScripcie konstruktorem jest metoda `constructor` w klasie albo zwykła
funkcja wywołana z `new` (tak pisało się przed ES2015). Operator `new` tworzy
pusty obiekt, podpina mu prototyp, uruchamia konstruktor z `this` wskazującym
na ten obiekt i go zwraca. Metody trafiają do prototypu, więc wszystkie
egzemplarze współdzielą jedną kopię funkcji.

- Use Cases (kiedy stosować)
  - Potrzebujesz wielu obiektów o tym samym kształcie (użytkownicy, produkty,
    zamówienia).
  - Obiekt wymaga walidacji albo wartości domyślnych już w chwili utworzenia.
  - Chcesz rozpoznawać typ obiektu przez `instanceof`.
- Pros
  - Jedno miejsce, które wie, jak zbudować poprawny obiekt
    ([Don't Repeat Yourself](chapters/patterns/misc/dont-repeat-yourself.md)).
  - Metody współdzielone przez prototyp, czyli mniej pamięci niż przy kopiach
    w każdym literale.
  - Naturalna baza pod [dziedziczenie](chapters/patterns/misc/inheritance.md).
- Cons
  - Wywołanie funkcji-konstruktora bez `new` kończy się błędem albo, w starym
    kodzie bez trybu ścisłego, zapisem do obiektu globalnego.
  - Kod klienta jest związany z konkretną klasą; gdy wybór klasy ma być
    elastyczny, lepsza jest [Factory](chapters/patterns/sdp/sdpc/factory.md).
  - Długa lista parametrów konstruktora szybko staje się nieczytelna (wtedy
    pomaga [Builder](chapters/patterns/sdp/sdpc/builder.md)).

## Diagram

```mermaid
flowchart LR
    Client["Klient"] -->|"new User(name, role)"| Constructor["constructor()"]
    Constructor -->|"waliduje i ustawia pola"| Instance["nowy obiekt User"]
    Instance -->|"metody z prototypu"| Prototype["User.prototype"]
```

## Example

### Problem - obiekty składane ręcznie

Każdy obiekt powstaje z osobnego literału. Nikt nie pilnuje kształtu, więc
literówka w nazwie pola przechodzi niezauważona, a metoda `describe()` jest
kopiowana do każdego obiektu.

```js
// Every object is assembled by hand, so nothing guards its shape
const piotr = {
  name: "Piotr",
  role: "admin",
  describe() {
    return `${this.name} (${this.role})`;
  },
};

const anna = {
  name: "Anna",
  rol: "editor", // typo: nobody notices
  describe() {
    return `${this.name} (${this.role})`;
  },
};

console.log(piotr.describe()); // "Piotr (admin)"
console.log(anna.describe()); // "Anna (undefined)"

// Each object carries its own copy of the same method
console.log(piotr.describe === anna.describe); // false
```

### Solution - jeden przepis na obiekt

```js
class User {
  // One place that knows how to build a valid user
  constructor(name, role = "guest") {
    if (typeof name !== "string" || name === "") {
      throw new TypeError("User: name is required");
    }
    this.name = name;
    this.role = role;
  }

  // Shared by all instances through the prototype
  describe() {
    return `${this.name} (${this.role})`;
  }
}

const piotr = new User("Piotr", "admin");
const anna = new User("Anna", "editor");
const guest = new User("Jan");

console.log(piotr.describe()); // "Piotr (admin)"
console.log(anna.describe()); // "Anna (editor)"
console.log(guest.describe()); // "Jan (guest)"

console.log(piotr.describe === anna.describe); // true
console.log(anna instanceof User); // true
```

> 💡 Ten sam efekt da funkcja-konstruktor: `function User(name) { this.name = name; }`
> plus metody dopisane do `User.prototype`. Klasa to wygodniejszy zapis tego
> samego mechanizmu.

## Resources

- <https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Classes/constructor>
- <https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/new>
- PL: <https://frontstack.pl/constructor-design-pattern/>
