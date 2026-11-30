# Null Object

> PL: Pusty Obiekt

## Preview 🎉

- <a href="./demo/null-object/">demo/null-object</a>

## Description

**Null Object** to obiekt, który ma ten sam interfejs co „prawdziwe" obiekty,
ale celowo nic nie robi (albo robi coś neutralnego). Podstawiasz go tam, gdzie
normalnie trafiłby `null` lub `undefined`. Dzięki temu kod klienta może po
prostu wywołać metodę i nie musi przed każdym użyciem sprawdzać, czy w ogóle
ma na czym ją wywołać.

Brak wyniku przestaje być przypadkiem specjalnym, a staje się jeszcze jednym
wariantem tego samego typu. To szczególny przypadek polimorfizmu, często
łączony z [Factory](chapters/patterns/sdp/sdpc/factory.md) i
[Strategy](chapters/patterns/sdp/sdpb/strategy.md), które zamiast `null`
zwracają pusty obiekt.

- Use Cases (kiedy stosować)
  - Kod jest usiany warunkami `if (obj !== null)` przed wywołaniem metody.
  - Opcjonalna zależność: logger, cache, analityka, która może być wyłączona.
  - Domyślne zachowanie dla nieznanego wariantu (np. nieobsługiwany format).
- Pros
  - Znikają powtarzane sprawdzenia `null` i błędy typu
    `Cannot read properties of null`.
  - Kod klienta traktuje wszystkie warianty jednakowo.
  - Domyślne zachowanie jest opisane w jednym, nazwanym miejscu.
- Cons
  - Może ukryć prawdziwy błąd: program działa dalej, choć czegoś zabrakło.
  - Dodatkowa klasa, którą trzeba utrzymywać razem z interfejsem.
  - Nie nadaje się tam, gdzie brak obiektu musi być wyraźnie obsłużony.

## Diagram

```mermaid
classDiagram
    class Client
    class Player {
        <<interface>>
        +play()
    }
    class VideoPlayer {
        +play()
    }
    class AudioPlayer {
        +play()
    }
    class NullPlayer {
        +play()
    }
    Client --> Player : woła play()
    Player <|.. VideoPlayer
    Player <|.. AudioPlayer
    Player <|.. NullPlayer : nic nie robi
```

## Example

### Problem - nieznany format zostawia `null`

Dla `mp3` i `mp4` wszystko działa. Wystarczy jednak nieobsługiwany format
(np. `"ogg"`), żeby `player` został `null`, a `player.play()` rzuciło
`TypeError`. Jedyna obrona to `if` przed każdym wywołaniem.

```js
class VideoPlayer {
  play() {
    console.log("VideoPlayer#play");
  }
}

class AudioPlayer {
  play() {
    console.log("AudioPlayer#play");
  }
}

let player = null;
const format = "mp3";

switch (format) {
  case "mp4":
    player = new VideoPlayer();
    break;
  case "mp3":
    player = new AudioPlayer();
    break;
  default:
  // do nothing
}

player.play();
```

### Solution - pusty obiekt zamiast `null`

`NullPlayer` ma metodę `play()` jak pozostałe odtwarzacze, więc pętla nie
potrzebuje żadnego warunku.

```js
class VideoPlayer {
  play() {
    console.log("VideoPlayer#play");
  }
}

class AudioPlayer {
  play() {
    console.log("AudioPlayer#play");
  }
}

class NullPlayer {
  play() {
    console.log("NullPlayer#play");
  }
}

const videos = {
  mp4: VideoPlayer,
  mp3: AudioPlayer,
  null: NullPlayer,
};

// Single
// const format = null;
// const player = new videos[format];
// player.play();

// Collection
const formats = ["mp3", "mp4", null];
formats.forEach((format) => {
  const player = new videos[format]();
  player.play();
});
```

## Resources

- <https://en.wikipedia.org/wiki/Null_object_pattern>
- <https://refactoring.guru/introduce-null-object>
