# Software Design Patterns / Structural / Composite

> PL: Kompozyt

## Preview 🎉

- <a href="./demo/composite/">demo/composite</a>

## Description

**Composite** to wzorzec strukturalny, który układa obiekty w _drzewo_ i pozwala
traktować pojedynczy element (liść) oraz całą grupę elementów (kompozyt)
dokładnie tak samo. Liść i kompozyt mają ten sam interfejs, a kompozyt po prostu
przekazuje wywołanie swoim dzieciom i składa wynik.

Dzięki temu klient nie musi wiedzieć, czy trzyma w ręku jeden plik, czy katalog
z tysiącem plików: woła `getSize()` i dostaje odpowiedź. Cała rekurencja siedzi
w strukturze, a nie w kodzie klienta.

- Use Cases (kiedy stosować)
  - Dane mają naturalną strukturę drzewa: system plików, menu z podmenu,
    drzewo komponentów UI, struktura organizacyjna, koszyk z zestawami.
  - Klient ma wykonywać tę samą operację na pojedynczym elemencie i na całej
    gałęzi (rozmiar, cena, renderowanie, walidacja).
- Pros
  - Klient nie rozróżnia liści i kontenerów - znika drabinka `instanceof`.
  - [Open-Closed Principle](chapters/patterns/solid/open-closed-principle.md):
    nowy rodzaj węzła dodajesz bez zmiany istniejącego kodu.
  - Dowolnie głębokie zagnieżdżenie bez dodatkowej pracy.
- Cons
  - Wspólny interfejs bywa naciągany: liść nie ma dzieci, więc metody typu
    `add()` mają sens tylko w kompozycie.
  - Trudniej ograniczyć, jakie elementy wolno wkładać do jakiego kontenera.

Do przechodzenia po takim drzewie przydaje się
[Iterator](chapters/patterns/sdp/sdpb/iterator.md), a do dokładania nowych
operacji bez zmiany węzłów - [Visitor](chapters/patterns/sdp/sdpb/visitor.md).

## Diagram

```mermaid
classDiagram
    class Component {
        <<interface>>
        +getSize() number
    }
    class File {
        +getSize() number
    }
    class Folder {
        +add(child)
        +getSize() number
    }
    Component <|.. File : liść
    Component <|.. Folder : kompozyt
    Folder o-- Component : children
```

## Example

### Problem - klient sam rozróżnia pliki i katalogi

`File` i `Folder` nie mają wspólnego interfejsu, więc każda operacja na drzewie
wymaga sprawdzania typu węzła i ręcznej rekurencji po stronie klienta.

```js
class File {
  constructor(name, size) {
    this.name = name;
    this.size = size;
  }
}

class Folder {
  constructor(name) {
    this.name = name;
    this.children = [];
  }
  add(child) {
    this.children.push(child);
    return this;
  }
}

// The client has to tell leaves from containers and walk the tree itself
function getSize(node) {
  if (node instanceof File) {
    return node.size;
  }
  if (node instanceof Folder) {
    let total = 0;
    for (const child of node.children) {
      total += getSize(child);
    }
    return total;
  }
  throw new Error("Unknown node type");
}

const root = new Folder("root")
  .add(new File("readme.md", 10))
  .add(new Folder("src").add(new File("index.js", 30)));

console.log({ size: getSize(root) });

// Every new node type (e.g. Shortcut) means another "if" in every client
```

### Solution - liść i kompozyt mają ten sam interfejs

```js
// Leaf
class File {
  constructor(name, size) {
    this.name = name;
    this.size = size;
  }
  getSize() {
    return this.size;
  }
}

// Composite: has the same interface as a leaf and delegates to children
class Folder {
  constructor(name) {
    this.name = name;
    this.children = [];
  }
  add(child) {
    this.children.push(child);
    return this;
  }
  getSize() {
    return this.children.reduce((total, child) => total + child.getSize(), 0);
  }
}

const root = new Folder("root")
  .add(new File("readme.md", 10))
  .add(new Folder("src").add(new File("index.js", 30)));

// The client treats a single file and a whole tree the same way
console.log({ size: root.getSize() });
console.log({ size: new File("notes.txt", 5).getSize() });
```

## Resources

- 🚀 <https://refactoring.guru/design-patterns/composite>
- <https://dev.to/jsmanifest/the-power-of-composite-pattern-in-javascript-2732>
- <https://jsmanifest.com/the-composite-pattern-in-javascript/>
- <https://www.dofactory.com/javascript/composite-design-pattern>
- <https://addyosmani.com/resources/essentialjsdesignpatterns/book/#compositepatternjquery>
- <https://en.wikipedia.org/wiki/Composite_pattern>
- PL: <https://pl.wikipedia.org/wiki/Kompozyt_(wzorzec_projektowy)>
