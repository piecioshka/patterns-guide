# Two-way Data Binding

> PL: Dwukierunkowe wiązanie danych

## Preview 🎉

- <a href="./demo/two-way-data-binding/">demo/two-way-data-binding</a>

## Description

**Two-way Data Binding** to mechanizm, który spina _model_ (dane) z _widokiem_
(np. polem formularza) w obie strony naraz. Gdy użytkownik coś wpisze, zmienia
się model. Gdy kod zmieni model, sam odświeża się widok. Nie trzeba ręcznie
przepisywać wartości ani w jedną, ani w drugą stronę.

Pod spodem to zwykle dwa kawałki: nasłuchiwanie zdarzeń widoku (`input`,
`change`) oraz wykrywanie zapisu do modelu (`Proxy`, settery albo
[Observer](chapters/patterns/sdp/sdpb/observer.md)). Tak działają m.in.
`v-model` w Vue i `[(ngModel)]` w Angularze. React celowo wybiera przepływ
jednokierunkowy: stan idzie w dół, zdarzenia w górę.

- Use Cases (kiedy stosować)
  - Formularze z wieloma polami, które mają odzwierciedlać stan aplikacji.
  - Podgląd na żywo: to samo pole widać w kilku miejscach ekranu.
  - Proste widoki, w których ręczna synchronizacja to czysty boilerplate.
- Pros
  - Mniej kodu: znikają handlery, które tylko przepisują wartości.
  - Model i widok nie rozjeżdżają się, bo synchronizacja jest w jednym miejscu.
  - Logika pracuje na zwykłym obiekcie, nie na elementach DOM.
- Cons
  - Trudniej prześledzić, _kto_ i _kiedy_ zmienił dane (zmiana przychodzi
    z dwóch stron).
  - Łatwo o kaskady aktualizacji, a nawet pętle, gdy wiązania zależą od siebie.
  - Przy dużej liczbie wiązań rośnie koszt wydajnościowy i trudność debugowania.

## Diagram

```mermaid
sequenceDiagram
    participant User
    participant View
    participant Model
    User->>View: wpisuje tekst
    View->>Model: zdarzenie input zapisuje wartość
    Model->>View: zapis do modelu odświeża widok
    Note over View,Model: kod też może zmienić model
    Model->>View: widok pokazuje nową wartość
```

## Example

Oba skrypty korzystają z tego samego HTML: pola `#name`, przycisku `#reset`
i elementu `#greeting`.

### Problem - model i widok rozjeżdżają się

Synchronizacja działa tylko w jedną stronę i tylko tam, gdzie ktoś pamiętał
o ręcznym odświeżeniu. Po kliknięciu „Reset model" model jest pusty, a pole
dalej pokazuje stary tekst.

```js
const $input = document.querySelector("#name");
const $greeting = document.querySelector("#greeting");
const $reset = document.querySelector("#reset");

const model = { name: "Piotr" };

// View -> Model: works, but the handler has to refresh the view by hand
$input.addEventListener("input", () => {
  model.name = $input.value;
  $greeting.textContent = model.name;
});

// Model -> View: nobody is notified, so the view goes out of sync
$reset.addEventListener("click", () => {
  model.name = "";
  console.log({ model: model.name, input: $input.value });
});

// The initial value never reaches the view either
console.log({ model: model.name, input: $input.value });
```

### Solution - jedno wiązanie pilnuje obu kierunków

`Proxy` przechwytuje każdy zapis do modelu i odświeża widok, a zdarzenie
`input` zapisuje do modelu to, co wpisał użytkownik.

```js
function bind(state, key, $input, $output) {
  const render = () => {
    $input.value = state[key];
    $output.textContent = state[key];
  };

  // Model -> View: every write to the model refreshes the view
  const model = new Proxy(state, {
    set(target, property, value) {
      target[property] = value;
      if (property === key) {
        render();
      }
      return true;
    },
  });

  // View -> Model: every keystroke writes to the model
  $input.addEventListener("input", () => {
    model[key] = $input.value;
  });

  render();
  return model;
}

const $input = document.querySelector("#name");
const $greeting = document.querySelector("#greeting");
const $reset = document.querySelector("#reset");

const model = bind({ name: "Piotr" }, "name", $input, $greeting);

$reset.addEventListener("click", () => {
  model.name = "";
  console.log({ model: model.name, input: $input.value });
});
```

## Resources

- <https://en.wikipedia.org/wiki/Data_binding>
- <https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Proxy>
- <https://developer.mozilla.org/en-US/docs/Web/API/Element/input_event>
