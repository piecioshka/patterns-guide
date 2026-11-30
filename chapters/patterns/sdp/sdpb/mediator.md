# Software Design Patterns / Behavioral / Mediator

> PL: Pośrednik, Mediator

## Preview 🎉

- <a href="./demo/mediator/">demo/mediator</a>

## Description

**Mediator** to wzorzec behawioralny, który ogranicza bezpośrednie powiązania
między obiektami. Zamiast rozmawiać każdy z każdym, obiekty rozmawiają
wyłącznie z pośrednikiem, a ten przekazuje wiadomość dalej. Dobrym obrazem
jest wieża kontroli lotów: piloci nie ustalają kolejności lądowania między
sobą, tylko z wieżą.

Bez pośrednika `n` obiektów może mieć nawet `n * (n - 1)` wzajemnych
referencji. Z pośrednikiem każdy zna tylko jego, więc zależności układają się
w gwiazdę. W przykładzie poniżej mediator ma postać szyny zdarzeń: instaluje
w obiektach metody `publish()` i `subscribe()`, a sam trzyma listę tematów
i odbiorców.

- Use Cases (kiedy stosować)
  - Wiele obiektów jest ze sobą ciasno powiązanych i zmiana jednego wymusza
    zmiany w pozostałych (np. pola formularza, które wzajemnie się włączają
    i wyłączają).
  - Komponentu nie da się użyć ponownie, bo zależy od zbyt wielu innych.
  - Komunikacja między modułami aplikacji ma przechodzić przez jedno miejsce.
- Pros
  - [Single Responsibility Principle](chapters/patterns/solid/single-responsibility-principle.md) -
    zasady komunikacji są w jednym miejscu.
  - [Open-Closed Principle](chapters/patterns/solid/open-closed-principle.md) -
    nowych uczestników dodajesz bez zmiany istniejących.
  - Luźne powiązania: uczestnicy nie wiedzą o sobie nawzajem.
- Cons
  - Pośrednik łatwo rozrasta się w „boski obiekt”, który wie o wszystkim.
  - Pojedynczy punkt awarii: błąd w pośredniku zatrzymuje całą komunikację.
  - Przepływ danych jest mniej widoczny niż przy bezpośrednim wywołaniu.

### Mediator vs Observer

- [Observer](chapters/patterns/sdp/sdpb/observer.md) opisuje relację
  jednokierunkową: obserwatorzy zapisują się u konkretnego obiektu i czekają
  na jego powiadomienia.
- **Mediator** stoi pomiędzy uczestnikami i pośredniczy w komunikacji w obu
  kierunkach. Często jest zbudowany na obserwatorze albo na
  [Publish-Subscribe](chapters/patterns/sdp/sdpb/pubsub.md), tak jak w tym
  przykładzie.

## Diagram

```mermaid
flowchart LR
    Cat[cat] -->|"publish('hungry-cat')"| Mediator((Mediator))
    Mediator -->|"feed()"| John[john]
    Mediator -->|"feed()"| Mike[mike]
    Mike -->|"publish('feed')"| Mediator
    Mediator -->|"thanks()"| Cat
    Mediator -->|"thanks()"| Dog[dog]
```

## Example

### Problem - każdy zna każdego

Plik `problem.js` w demie jest pusty, więc poniższy kod to ilustracja
punktu wyjścia: zwierzę musi dostać referencje do wszystkich osób.

```js
function Person(name) {
  this.name = name;
}

Person.prototype.feed = function () {
  console.log(this.name + " is feed animal");
};

function Animal(name, people) {
  this.name = name;
  this.people = people; // the animal has to know every person
}

Animal.prototype.hungry = function () {
  this.people.forEach((person) => person.feed());
};

const john = new Person("john");
const mike = new Person("mike");
const cat = new Animal("cat", [john, mike]);

cat.hungry();

// Every new participant = new references in all the others.
```

### Solution - komunikacja przez pośrednika

```js
function Person(name) {
  this.name = name;
}

Person.prototype.feed = function () {
  console.log(this.name + " is feed animal");
};

// ---

function Animal(name) {
  this.name = name;
}

Animal.prototype.thanks = function () {
  console.log("animal " + this.name + " is thankful");
};

// ---

const Mediator = (function () {
  const list = {};

  function publish(topic) {
    const subscribers = list[topic];
    if (!subscribers) return;
    subscribers.forEach((subscriber) =>
      subscriber.callback.call(subscriber.context),
    );
  }

  function subscribe(topic, callback) {
    list[topic] = list[topic] || [];
    list[topic].push({
      context: this,
      callback: callback,
    });
  }

  return {
    install: function (subject) {
      subject.publish = publish;
      subject.subscribe = subscribe;
    },
  };
})();

const john = new Person("john");
const mike = new Person("mike");

const cat = new Animal("cat");
const dog = new Animal("dog");

// Install to each created object.
[john, mike, cat, dog].forEach((object) => Mediator.install(object));

john.subscribe("hungry-cat", john.feed);
mike.subscribe("hungry-cat", mike.feed);
cat.publish("hungry-cat");

console.log("---");

cat.subscribe("feed", cat.thanks);
dog.subscribe("feed", dog.thanks);
mike.publish("feed");

// john is feed animal
// mike is feed animal
// ---
// animal cat is thankful
// animal dog is thankful
```

Kot nie zna Johna ani Mike'a, a oni nie znają kota. Wszyscy znają tylko
temat (`hungry-cat`, `feed`) i metody zainstalowane przez mediator.

## Resources

- 🚀 <https://refactoring.guru/design-patterns/mediator>
- <https://jsmanifest.com/the-mediator-pattern-in-javascript/>
- <https://www.dofactory.com/javascript/mediator-design-pattern>
- <https://addyosmani.com/resources/essentialjsdesignpatterns/book/#mediatorpatternjavascript>
- <https://en.wikipedia.org/wiki/Mediator_pattern>
- PL: <http://jsdn.pl/wzorzec-mediator-w-javascripcie/>
- PL: <https://frontstack.pl/mediator-design-pattern/>
