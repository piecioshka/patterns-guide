# Software Design Patterns / Behavioral / Iterator

> PL: Iterator

## Preview 🎉

- <a href="./demo/iterator/">demo/iterator</a>

## Description

**Iterator** to wzorzec behawioralny, który pozwala przejść po elementach
kolekcji bez wiedzy o tym, jak jest zbudowana w środku. Tablica, lista
wiązana czy drzewo - klient zawsze robi to samo: prosi o następny element,
dopóki jakiś jest.

W JavaScripcie wzorzec jest wbudowany w język jako **protokół iteracji**.
Obiekt jest iterowalny, gdy ma metodę `[Symbol.iterator]()`, która zwraca
iterator, czyli obiekt z metodą `next()` oddającą `{ value, done }`. Z tego
protokołu korzystają `for...of`, operator rozproszenia (`...`),
destrukturyzacja, `Array.from()`, `Map`, `Set` i generatory.

- Use Cases (kiedy stosować)
  - Kolekcja ma złożoną budowę (lista wiązana, drzewo, graf), a klient ma
    dostać prostą pętlę.
  - Chcesz móc zmienić sposób przechowywania danych bez zmiany kodu klientów.
  - Dane powstają leniwie albo jest ich nieskończenie wiele (stronicowanie,
    strumienie, generatory).
- Pros
  - [Single Responsibility Principle](chapters/patterns/solid/single-responsibility-principle.md) -
    sposób przechodzenia jest oddzielony od kolekcji i od kodu klienta.
  - Jeden sposób iterowania po dowolnej strukturze, wspierany przez składnię
    języka.
  - Kilka niezależnych przejść po tej samej kolekcji naraz - każdy iterator
    pamięta własną pozycję.
- Cons
  - Przerost dla prostych kolekcji, gdzie wystarcza tablica.
  - Iterator bywa wolniejszy niż bezpośredni dostęp po indeksie.
  - Zmiana kolekcji w trakcie iteracji daje trudne do przewidzenia wyniki.

## Diagram

```mermaid
sequenceDiagram
    participant Client
    participant Playlist
    participant Iterator
    Client->>Playlist: Symbol.iterator
    Playlist-->>Client: iterator
    loop dopóki done jest false
        Client->>Iterator: next()
        Iterator-->>Client: value, done
    end
```

Dokładnie te kroki wykonuje za Ciebie pętla `for...of`.

## Example

### Problem - klient zna budowę kolekcji

```js
class Playlist {
  constructor() {
    this.head = null;
  }
  add(title) {
    const node = { title, next: null };
    if (!this.head) {
      this.head = node;
      return;
    }
    let last = this.head;
    while (last.next) {
      last = last.next;
    }
    last.next = node;
  }
}

const playlist = new Playlist();
playlist.add("Intro");
playlist.add("Main Theme");
playlist.add("Outro");

// The client must know that Playlist is a linked list.
let node = playlist.head;
while (node) {
  console.log(node.title);
  node = node.next;
}

// If Playlist switches to an array, every loop like this one breaks.
// And the built-in tools do not work:
// for (const title of playlist) {} // TypeError: playlist is not iterable
```

### Solution - kolekcja udostępnia iterator

```js
class Playlist {
  constructor() {
    this.head = null;
  }
  add(title) {
    const node = { title, next: null };
    if (!this.head) {
      this.head = node;
      return;
    }
    let last = this.head;
    while (last.next) {
      last = last.next;
    }
    last.next = node;
  }
  // Iterator: hides the traversal behind next().
  [Symbol.iterator]() {
    let node = this.head;
    return {
      next() {
        if (!node) {
          return { done: true, value: undefined };
        }
        const value = node.title;
        node = node.next;
        return { done: false, value };
      },
    };
  }
}

const playlist = new Playlist();
playlist.add("Intro");
playlist.add("Main Theme");
playlist.add("Outro");

// The client does not know how the songs are stored.
for (const title of playlist) {
  console.log(title);
}

// The whole language cooperates with the iteration protocol.
const titles = [...playlist];
const [first] = playlist;
console.log({ titles, first });
```

> 💡 To samo krócej zapiszesz generatorem: metoda `*[Symbol.iterator]()`
> z instrukcją `yield node.title` w pętli. Generator sam tworzy obiekt
> z metodą `next()`.

## Resources

- 🚀 <https://refactoring.guru/design-patterns/iterator>
- <https://www.dofactory.com/javascript/iterator-design-pattern>
- <https://addyosmani.com/resources/essentialjsdesignpatterns/book/#iteratorpatternjquery>
- <https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Iteration_protocols>
- <https://en.wikipedia.org/wiki/Iterator_pattern>
