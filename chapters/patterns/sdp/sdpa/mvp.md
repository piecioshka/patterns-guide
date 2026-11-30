# Software Design Patterns / Architectural / Model View Presenter

> PL: Model Widok Prezenter

## Preview 🎉

- <a href="./demo/mvp/">demo/mvp</a>

## Description

**Model View Presenter** (MVP) to wzorzec architektoniczny, który dzieli
interfejs użytkownika na trzy części i całą logikę prezentacji przenosi do
prezentera. Widok jest _pasywny_: potrafi tylko coś wyświetlić i zgłosić, że
użytkownik coś zrobił. Nie podejmuje decyzji i nie zna modelu.

Prezenter stoi pośrodku: odbiera zdarzenia z widoku, zmienia model, a potem
formatuje dane i każe widokowi je pokazać. Ponieważ rozmawia z widokiem przez
wąski interfejs, w testach wystarczy podstawić atrapę widoku i sprawdzić całą
logikę bez przeglądarki.

- Use Cases (kiedy stosować)
  - Logikę UI chcesz testować jednostkowo, bez DOM i bez klikania.
  - Ten sam prezenter ma obsłużyć różne widoki (web, mobile, terminal).
  - Handlery zdarzeń zaczynają mieszać stan, reguły biznesowe i manipulację DOM.
- Pros
  - Bardzo dobra testowalność: widok da się zastąpić atrapą.
  - Wyraźny podział odpowiedzialności
    ([Single Responsibility Principle](chapters/patterns/solid/single-responsibility-principle.md)).
  - Widok można wymienić bez ruszania logiki.
- Cons
  - Więcej kodu i klas niż w prostym skrypcie z handlerem.
  - Prezenter ma tendencję do puchnięcia, bo trafia do niego cała logika ekranu.
  - Ręczne przepychanie danych do widoku (brak automatycznego wiązania danych).

Legend

- The model is an interface defining the data to be displayed or otherwise acted
  upon in the user interface.
- The presenter acts upon the model and the view. It retrieves data from repositories
  (the model), and formats it for display in the view.
- The view is a passive interface that displays data (the model) and routes user
  commands (events) to the presenter to act upon that data.

### MVP vs MVC

- W [MVC](chapters/patterns/sdp/sdpa/mvc.md) widok może sam obserwować model
  i się odświeżać, a kontroler głównie obsługuje wejście użytkownika.
- W **MVP** widok i model nic o sobie nie wiedzą: cała komunikacja przechodzi
  przez prezentera.

## Diagram

```mermaid
sequenceDiagram
    participant User
    participant View
    participant Presenter
    participant Model
    User->>View: klik
    View->>Presenter: zdarzenie increment
    Presenter->>Model: increment()
    Model-->>Presenter: nowy stan
    Presenter->>View: showCount(text)
    View-->>User: zaktualizowany ekran
```

## Example

Oba warianty korzystają z tego samego HTML:

```html
<output id="counter">0</output> <button id="increment" type="button">+1</button>
```

### Problem - stan, reguły i DOM w jednym handlerze

```js
const $counter = document.querySelector("#counter");
const $increment = document.querySelector("#increment");

// State, business rule and rendering are tangled in one event handler
let count = 0;

$increment.addEventListener("click", () => {
  if (count < 5) {
    count++;
  }
  $counter.textContent = count === 5 ? "5 (max)" : String(count);
});

// How to test the "max 5" rule without a browser and without clicking?
```

### Solution - pasywny widok, logika w prezenterze

```js
// Model: data and business rules, knows nothing about the UI
class CounterModel {
  constructor(max) {
    this.count = 0;
    this.max = max;
  }
  increment() {
    if (this.count < this.max) {
      this.count++;
    }
  }
  isMax() {
    return this.count === this.max;
  }
}

// View: passive, only displays text and forwards user events
class CounterView {
  constructor($counter, $increment) {
    this.$counter = $counter;
    this.$increment = $increment;
  }
  onIncrement(handler) {
    this.$increment.addEventListener("click", handler);
  }
  showCount(text) {
    this.$counter.textContent = text;
  }
}

// Presenter: reacts to view events, updates the model, formats the output
class CounterPresenter {
  constructor(model, view) {
    this.model = model;
    this.view = view;
    this.view.onIncrement(() => this.increment());
  }
  increment() {
    this.model.increment();
    const { count } = this.model;
    this.view.showCount(this.model.isMax() ? `${count} (max)` : String(count));
  }
}

const view = new CounterView(
  document.querySelector("#counter"),
  document.querySelector("#increment"),
);

new CounterPresenter(new CounterModel(5), view);

// In a test, the view is replaced by a fake object with the same two methods
```

## Resources

- <https://en.wikipedia.org/wiki/Model-view-presenter>
- <https://martinfowler.com/eaaDev/uiArchs.html>
- <https://martinfowler.com/eaaDev/PassiveScreen.html>
