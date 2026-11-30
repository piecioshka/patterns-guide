# Software Design Patterns / Behavioral / Publish-Subscribe Pattern

> PL: Publikacja / Subskrypcja

## Preview 🎉

- <a href="./demo/pubsub/">demo/pubsub</a>

## Description

**Publish-Subscribe** (pub/sub) to wzorzec komunikacji, w którym nadawca
(publisher) nie wysyła wiadomości do konkretnych odbiorców. Publikuje ją
w nazwanym kanale (temacie), a dostają ją wszyscy, którzy ten kanał
subskrybują. Nadawca nie wie, kto słucha i czy ktokolwiek słucha, a odbiorca
nie wie, kto nadał.

Pomiędzy stronami stoi pośrednik: kanał, szyna zdarzeń albo broker
wiadomości. To on trzyma listę subskrybentów i rozsyła wiadomości. W małej
skali jest to obiekt w pamięci (jak w przykładzie), w dużej osobna usługa,
np. kolejka wiadomości między mikroserwisami.

- Use Cases (kiedy stosować)
  - Moduły aplikacji mają reagować na zdarzenia, nie wiedząc o sobie nawzajem.
  - Jedno zdarzenie ma wielu niezależnych odbiorców (logowanie, analityka, UI).
  - Komunikacja między osobnymi procesami lub usługami.
- Pros
  - Bardzo luźne powiązania: strony znają tylko nazwę kanału i kształt
    wiadomości.
  - [Open-Closed Principle](chapters/patterns/solid/open-closed-principle.md) -
    nowego odbiorcę dodajesz bez zmiany nadawcy.
  - Łatwo skalować liczbę nadawców i odbiorców.
- Cons
  - Trudno prześledzić, kto reaguje na dane zdarzenie.
  - Literówka w nazwie kanału nie daje błędu, wiadomość po prostu przepada.
  - Nadawca nie wie, czy wiadomość została obsłużona.

### Publish-Subscribe vs Observer

Oba wzorce służą do powiadamiania o zdarzeniach i często są mylone. Różnica
leży w tym, kto zna kogo.

| Cecha                      | [Observer](chapters/patterns/sdp/sdpb/observer.md) | Publish-Subscribe                  |
| -------------------------- | -------------------------------------------------- | ---------------------------------- |
| Kto trzyma listę odbiorców | Obiekt obserwowany (subject)                       | Pośrednik (kanał, broker)          |
| Czy strony się znają       | Obserwator zna obiekt, u którego się zapisuje      | Nie, obie strony znają tylko kanał |
| Adresowanie                | Zapis u konkretnego obiektu                        | Zapis na nazwę kanału (tematu)     |
| Typowy zasięg              | Wewnątrz jednej aplikacji                          | Także między procesami i usługami  |
| Przykład                   | `button.addEventListener("click", ...)`            | Szyna zdarzeń, kolejka wiadomości  |

W skrócie: w obserwatorze zapisujesz się u źródła zdarzeń, a w pub/sub
zapisujesz się na temat, niezależnie od tego, kto będzie w nim nadawał.

## Diagram

```mermaid
flowchart LR
    P1[publisher] -->|"emit(payload)"| Channel{{"channel('click')"}}
    P2[publisher2] -->|"emit(payload)"| Channel
    Channel -->|payload| S1[subscriber A]
    Channel -->|payload| S2[subscriber B]
```

## Example

### Problem - nadawca zna wszystkich odbiorców

Plik `problem.js` w demie jest pusty, więc poniższy kod to ilustracja
punktu wyjścia: przycisk sam woła każdego odbiorcę po nazwie.

```js
const analytics = {
  track(payload) {
    console.log("analytics", payload.random);
  },
};

const logger = {
  log(payload) {
    console.log("logger", payload.random);
  },
};

const button = {
  click() {
    const payload = { random: Math.random() };
    // The publisher knows every receiver by name.
    analytics.track(payload);
    logger.log(payload);
  },
};

button.click();

// A new receiver = editing the button.
```

### Solution - nadawca i odbiorca znają tylko kanał

```js
const channels = {};

function channel(name) {
  if (channels[name]) {
    return channels[name];
  }
  return (channels[name] = {
    _listeners: [],
    on(cb) {
      this._listeners.push(cb);
    },
    emit(payload) {
      this._listeners.forEach((cb) => cb(payload));
    },
  });
}

const publisher = channel("click");
const subscriber = (payload) => {
  console.log(payload.random);
};

publisher.on(subscriber);

publisher.emit({ random: Math.random() });
publisher.emit({ random: Math.random() });

const publisher2 = channel("click");
publisher2.emit({ random: Math.random() });
```

`publisher2` pobiera ten sam kanał po nazwie `click`, więc jego wiadomość
trafia do subskrybenta zapisanego wcześniej przez `publisher`. Żadna ze stron
nie ma referencji do drugiej.

## Resources

- <https://jsmanifest.com/the-publish-subscribe-pattern-in-javascript/>
- <https://en.wikipedia.org/wiki/Publish%E2%80%93subscribe_pattern>
- <https://learn.microsoft.com/en-us/azure/architecture/patterns/publisher-subscriber>
