# Software Design Patterns / Structural / Bridge

> PL: Most

## Preview 🎉

- <a href="./demo/bridge/">demo/bridge</a>

## Description

**Bridge** to wzorzec strukturalny, który rozdziela jedną rozrastającą się
hierarchię klas na dwie niezależne: **abstrakcję** (co robimy) i
**implementację** (jak to robimy). Abstrakcja trzyma referencję do implementacji
i deleguje do niej pracę - ta referencja to właśnie „most".

Problem, który rozwiązuje, to eksplozja klas. Gdy klasa zmienia się w dwóch
wymiarach naraz (np. rodzaj powiadomienia i kanał wysyłki), dziedziczenie
wymusza osobną klasę dla każdej pary. Po rozdzieleniu wymiary rosną niezależnie:
zamiast `n * m` klas jest ich `n + m`.

- Use Cases (kiedy stosować)
  - Klasa ma dwa (lub więcej) niezależne wymiary zmienności: kształt i sposób
    rysowania, powiadomienie i kanał, pilot i urządzenie, widok i platforma.
  - Implementację trzeba móc podmienić w trakcie działania programu.
  - Nazwy klas zaczynają wyglądać jak iloczyn kartezjański (`EmailAlert`,
    `SmsAlert`, `EmailReminder`, `SmsReminder`).
- Pros
  - Koniec eksplozji klas: każdy wymiar rozwija się osobno.
  - [Open-Closed Principle](chapters/patterns/solid/open-closed-principle.md):
    nowy kanał albo nowy rodzaj powiadomienia to jedna nowa klasa.
  - [Composition over inheritance](chapters/patterns/misc/composition-over-inheritance.md)
    w praktyce.
- Cons
  - Dodatkowy poziom pośredni; przy jednym wymiarze zmienności to przerost
    formy.
  - Trzeba z góry trafnie rozpoznać, które wymiary są naprawdę niezależne.

### Bridge vs Adapter

- **Bridge** projektuje się _z góry_, żeby abstrakcja i implementacja mogły
  rozwijać się niezależnie.
- [Adapter](chapters/patterns/sdp/sdps/adapter.md) dokłada się _po fakcie_, żeby
  pogodzić ze sobą już istniejące, niekompatybilne interfejsy.

## Diagram

```mermaid
classDiagram
    class Notification {
        +send(text)
    }
    class Alert {
        +send(text)
    }
    class Reminder {
        +send(text)
    }
    class Channel {
        <<interface>>
        +deliver(text)
    }
    class EmailChannel {
        +deliver(text)
    }
    class SmsChannel {
        +deliver(text)
    }
    Notification <|-- Alert
    Notification <|-- Reminder
    Notification o-- Channel : most
    Channel <|.. EmailChannel
    Channel <|.. SmsChannel
```

## Example

### Problem - każda para (rodzaj, kanał) to osobna klasa

```js
// Two dimensions (message type x channel) glued together by inheritance
class EmailAlert {
  send(text) {
    console.log(`[email] ALERT: ${text.toUpperCase()}`);
  }
}

class SmsAlert {
  send(text) {
    console.log(`[sms] ALERT: ${text.toUpperCase()}`);
  }
}

class EmailReminder {
  send(text) {
    console.log(`[email] Reminder: ${text}`);
  }
}

class SmsReminder {
  send(text) {
    console.log(`[sms] Reminder: ${text}`);
  }
}

new EmailAlert().send("Server is down");
new SmsReminder().send("Stand-up at 10:00");

// 2 types x 2 channels = 4 classes.
// Adding a push channel and a newsletter type gives 3 x 3 = 9 classes.
```

### Solution - dwie niezależne hierarchie połączone referencją

```js
// Implementation hierarchy: how to deliver
class EmailChannel {
  deliver(text) {
    console.log(`[email] ${text}`);
  }
}

class SmsChannel {
  deliver(text) {
    console.log(`[sms] ${text}`);
  }
}

// Abstraction hierarchy: what to send. The channel reference is the bridge
class Notification {
  constructor(channel) {
    this.channel = channel;
  }
}

class Alert extends Notification {
  send(text) {
    this.channel.deliver(`ALERT: ${text.toUpperCase()}`);
  }
}

class Reminder extends Notification {
  send(text) {
    this.channel.deliver(`Reminder: ${text}`);
  }
}

new Alert(new EmailChannel()).send("Server is down");
new Reminder(new SmsChannel()).send("Stand-up at 10:00");

// A new channel is one new class and it works with every notification type
class PushChannel {
  deliver(text) {
    console.log(`[push] ${text}`);
  }
}

new Alert(new PushChannel()).send("Disk is full");
```

## Resources

- 🚀 <https://refactoring.guru/design-patterns/bridge>
- <https://www.dofactory.com/javascript/bridge-design-pattern>
- <https://en.wikipedia.org/wiki/Bridge_pattern>
- PL: <http://www.algorytm.org/wzorce-projektowe/most-bridge.html>
