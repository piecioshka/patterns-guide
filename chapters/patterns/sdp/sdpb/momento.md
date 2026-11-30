# Software Design Patterns / Behavioral / Momento

> PL: Pamiątka

## Preview 🎉

- <a href="./demo/momento/">demo/momento</a>

## Description

**Pamiątka** (Memento, w tytule rozdziału zapisana jako „Momento”) to wzorzec
behawioralny, który pozwala zapisać stan obiektu i później go przywrócić, bez
ujawniania szczegółów jego budowy. Działa jak zapis stanu w grze: robisz
migawkę, idziesz dalej, a gdy coś pójdzie źle, wracasz do zapisanego punktu.

We wzorcu występują trzy role. **Originator** (źródło) to obiekt, którego stan
zapisujemy - tylko on tworzy migawki i tylko on umie je odczytać. **Memento**
(pamiątka) to niezmienna migawka stanu. **Caretaker** (opiekun) przechowuje
migawki, np. jako historię, ale do nich nie zagląda.

- Use Cases (kiedy stosować)
  - Cofanie zmian (undo) w edytorze, formularzu, grze.
  - Punkty kontrolne i wycofanie nieudanej operacji (rollback).
  - Bezpośredni dostęp do pól obiektu naruszałby jego hermetyzację.
- Pros
  - Stan obiektu zapisujesz bez naruszania jego hermetyzacji.
  - Źródło nie musi samo prowadzić historii - robi to opiekun.
  - Migawka jest niezmienna, więc późniejsze zmiany obiektu jej nie psują.
- Cons
  - Częste migawki dużego stanu zużywają dużo pamięci.
  - Opiekun musi wiedzieć, kiedy stare migawki można usunąć.
  - JavaScript nie ukryje zawartości migawki przed opiekunem tak szczelnie jak
    języki z klasami zagnieżdżonymi; pozostaje umowa albo pola prywatne (`#`).

## Diagram

```mermaid
sequenceDiagram
    participant History as History (caretaker)
    participant Editor as Editor (originator)
    participant Memento
    History->>Editor: save()
    Editor->>Memento: new Memento(state)
    Editor-->>History: memento
    Note over Editor: kolejne zmiany stanu
    History->>Editor: restore(memento)
    Editor->>Memento: odczytaj stan
```

## Example

### Problem - historia trzyma referencję, a nie kopię

```js
class Editor {
  constructor() {
    this.state = { text: "", cursor: 0 };
  }
  type(words) {
    this.state.text += words;
    this.state.cursor = this.state.text.length;
  }
}

const editor = new Editor();
const history = [];

editor.type("Hello");
history.push(editor.state); // saves a reference, not a snapshot

editor.type(" World");

editor.state = history.pop(); // "undo"
console.log(editor.state.text); // 'Hello World' - nothing was restored

// The history reaches into the internals of Editor,
// so every change of its fields breaks the code outside.
```

### Solution - migawka tworzona przez sam obiekt

```js
// Memento: immutable snapshot, opaque for everybody except Editor.
class Memento {
  constructor(state) {
    this.state = Object.freeze({ ...state });
  }
}

// Originator: the only one who creates and reads snapshots.
class Editor {
  constructor() {
    this.text = "";
    this.cursor = 0;
  }
  type(words) {
    this.text += words;
    this.cursor = this.text.length;
  }
  save() {
    return new Memento({ text: this.text, cursor: this.cursor });
  }
  restore(memento) {
    this.text = memento.state.text;
    this.cursor = memento.state.cursor;
  }
}

// Caretaker: keeps snapshots, never looks inside.
const history = [];
const editor = new Editor();

editor.type("Hello");
history.push(editor.save());

editor.type(" World");
console.log(editor.text); // 'Hello World'

editor.restore(history.pop());
console.log(editor.text); // 'Hello'
console.log(editor.cursor); // 5
```

Historia to zwykła tablica migawek. Gdy `Editor` dostanie nowe pole,
zmieniają się tylko `save()` i `restore()`.

## Resources

- 🚀 <https://refactoring.guru/design-patterns/memento>
- <https://www.dofactory.com/javascript/memento-design-pattern>
- <https://en.wikipedia.org/wiki/Memento_pattern>
