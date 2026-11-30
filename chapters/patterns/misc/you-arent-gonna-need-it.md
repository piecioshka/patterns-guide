# YAGNI = You aren't gonna need it

> PL: Nie będziesz tego potrzebować

## Preview 🎉

- <a href="./demo/you-arent-gonna-need-it/">demo/you-arent-gonna-need-it</a>

## Description

**YAGNI** to zasada z Extreme Programming: nie pisz funkcji, dopóki naprawdę
nie jest potrzebna. Kod dodany „na zapas" kosztuje od razu (trzeba go napisać,
przetestować, czytać i utrzymywać), a korzyść jest tylko zakładem o przyszłość.
Zwykle przegranym: wymagania przychodzą inne, niż zgadywaliśmy.

YAGNI nie zwalnia z dbania o jakość. Dotyczy _funkcji i abstrakcji_, o które
nikt nie prosił, a nie testów czy czytelnego kodu. Wręcz przeciwnie: prosty,
dobrze przetestowany kod najłatwiej rozbudować w dniu, w którym potrzeba
faktycznie się pojawi. Zasada idzie w parze
z [KISS](chapters/patterns/misc/keep-it-simple-stupid.md).

- Use Cases (kiedy stosować)
  - Słyszysz (albo myślisz) „to się kiedyś przyda".
  - Dodajesz parametr, opcję albo format, którego nikt dziś nie używa.
  - Budujesz abstrakcję dla jednej implementacji (na zapas pod
    [Open-Closed Principle](chapters/patterns/solid/open-closed-principle.md)).
- Pros
  - Mniej kodu do utrzymania i mniej martwych gałęzi.
  - Szybciej dowozisz to, co jest potrzebne teraz.
  - Decyzje projektowe zapadają wtedy, gdy znasz prawdziwe wymagania.
- Cons
  - Późniejsze dodanie funkcji bywa droższe, jeśli kod trudno zmienić.
  - Nie każdą decyzję da się tanio odłożyć (np. format danych, publiczne API).
  - Bywa wymówką dla braku testów albo refaktoryzacji.

## Diagram

```mermaid
flowchart TD
    Idea[Pomysł na nową funkcję] --> Needed{Czy ktoś potrzebuje tego dziś?}
    Needed -->|Tak| Build[Zaimplementuj najprościej, jak się da]
    Needed -->|Nie| Skip[Nie pisz, wróć, gdy pojawi się potrzeba]
```

## Example

### Problem - eksport „na przyszłość"

Wymaganie brzmiało: eksport użytkowników do JSON. Powstały cztery formaty
i trzy opcje. Nieużywana gałąź XML ma błąd (nie escapuje `&`), a YAML nie
działa wcale.

```js
// The requirement: export users as JSON. Everything else is "for later".
function exportUsers(users, options = {}) {
  const format = options.format || "json";
  const delimiter = options.delimiter || ",";
  const fields = options.fields || Object.keys(users[0]);

  switch (format) {
    case "json":
      return JSON.stringify(users);
    case "csv":
      return users
        .map((user) => fields.map((field) => user[field]).join(delimiter))
        .join("\n");
    case "xml":
      // Never used, never tested: values are not escaped
      return users
        .map((user) => `<user><name>${user.name}</name></user>`)
        .join("");
    case "yaml":
      throw new Error("Not implemented yet");
    default:
      throw new Error(`Unknown format: ${format}`);
  }
}

const users = [{ name: "Piotr" }, { name: "Tom & Jerry" }];

// The only call in the whole application
console.log(exportUsers(users));

// Code nobody asked for still has to be read, tested and maintained
console.log(exportUsers(users, { format: "xml" }));
```

### Solution - dokładnie tyle, ile trzeba

```js
// Exactly what is needed today, nothing more
function exportUsers(users) {
  return JSON.stringify(users);
}

const users = [{ name: "Piotr" }, { name: "Tom & Jerry" }];

console.log(exportUsers(users));

// CSV or XML? Add it on the day somebody actually asks for it.
```

## Resources

- <https://en.wikipedia.org/wiki/You_aren%27t_gonna_need_it>
- <https://martinfowler.com/bliki/Yagni.html>
