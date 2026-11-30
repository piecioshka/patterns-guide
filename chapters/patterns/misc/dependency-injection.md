# Dependency Injection

> PL: Wstrzykiwanie zależności

## Preview 🎉

- <a href="./demo/dependency-injection/">demo/dependency-injection</a>

## Description

**Dependency Injection** (DI) polega na tym, że obiekt nie tworzy sam rzeczy,
których potrzebuje do pracy, tylko dostaje je z zewnątrz: przez konstruktor,
setter albo argument funkcji. Klasa mówi „potrzebuję czegoś, co umie wysłać
wiadomość", a to, _co_ dokładnie dostanie, ustala ten, kto ją tworzy.

To jedna z form [Inversion of Control](chapters/patterns/misc/inversion-of-control.md)
i najprostszy sposób na spełnienie
[Dependency Inversion Principle](chapters/patterns/solid/dependency-inversion-principle.md).
W małym projekcie wystarczy przekazać zależność ręcznie. W dużym składaniem
obiektów zajmuje się kontener DI (patrz sekcja Tools).

- Use Cases (kiedy stosować)
  - Chcesz testować klasę bez prawdziwej bazy, sieci czy skrzynki pocztowej.
  - Ta sama logika ma działać z różnymi implementacjami (SMTP, SMS, kolejka).
  - Zależność ma własną konfigurację, której klasa nie powinna znać.
- Pros
  - Łatwe testy: w miejsce prawdziwej zależności wchodzi atrapa.
  - Zależności są jawne, widać je w sygnaturze konstruktora.
  - Luźne sprzężenie i wymienne implementacje
    ([Open-Closed Principle](chapters/patterns/solid/open-closed-principle.md)).
- Cons
  - Ktoś musi wszystko poskładać: więcej kodu w miejscu tworzenia obiektów.
  - Długie listy parametrów konstruktora, gdy klasa robi za dużo.
  - Kontenery DI dodają „magii", przez którą trudniej znaleźć, skąd wzięła się
    dana implementacja.

## Diagram

```mermaid
classDiagram
    class UserService {
        -mailer
        +register(address)
    }
    class Mailer {
        <<interface>>
        +send(address, message)
    }
    class SmtpMailer {
        +send(address, message)
    }
    class FakeMailer {
        +send(address, message)
    }
    class Injector
    UserService --> Mailer : używa
    Mailer <|.. SmtpMailer
    Mailer <|.. FakeMailer
    Injector ..> UserService : tworzy i wstrzykuje mailer
```

## Example

### Problem - zależność zaszyta w środku klasy

`UserService` sam tworzy `SmtpMailer`. Nie da się go podmienić ani
przetestować `register()` bez wysyłania prawdziwej wiadomości.

```js
class SmtpMailer {
  send(address, message) {
    console.log(`SMTP -> ${address}: ${message}`);
  }
}

class UserService {
  constructor() {
    // The dependency is created inside, so it is hidden and hardwired
    this.mailer = new SmtpMailer();
  }

  register(address) {
    this.mailer.send(address, "Welcome!");
  }
}

const service = new UserService();
service.register("piotr@example.com");

// How to send an SMS instead, or test register() without a real mailer?
```

### Solution - zależność przekazana przez konstruktor

```js
class SmtpMailer {
  send(address, message) {
    console.log(`SMTP -> ${address}: ${message}`);
  }
}

class FakeMailer {
  constructor() {
    this.sent = [];
  }

  send(address, message) {
    this.sent.push({ address, message });
  }
}

class UserService {
  // The dependency comes from the outside (constructor injection)
  constructor(mailer) {
    this.mailer = mailer;
  }

  register(address) {
    this.mailer.send(address, "Welcome!");
  }
}

// Production: the real mailer
const service = new UserService(new SmtpMailer());
service.register("piotr@example.com");

// Test: a fake mailer, nothing leaves the process
const mailer = new FakeMailer();
const tested = new UserService(mailer);
tested.register("test@example.com");
console.log({ sent: mailer.sent });
```

## Tools

- <https://github.com/typesoft/container-ioc>
- <https://github.com/inversify/InversifyJS>
- <https://github.com/gobwas/dm.js>

## Talks

- [ ] <https://www.youtube.com/watch?v=0X1Ns2NRfks>
  - Dependency Injection basics - Fun Fun Function
- [x] PL: <https://www.youtube.com/watch?v=KmwGes5yo98>
  - Tomasz Budrewicz: Kontenery Dependency Injection [PL] - WarsawJS Meetup #53
- [ ] PL: <https://www.youtube.com/watch?v=SnsIw3cZR5k>
  - Dependency Injection - jak od zależności nie dostawać mdłości
- [ ] PL: <https://www.youtube.com/watch?v=UQleK0fOjd4>
  - Jeszcze łatwiejsze wzorce projektowe #1 - Dependency injection,
    wstrzykiwanie zależności
- [ ] PL: <https://www.youtube.com/watch?v=fpGzOkIgDhs>
  - [FDD 2014] Maciej Aniserowicz: Dependency Injection

## Resources

- <https://jsmanifest.com/dependency-injection-container-in-javascript/>
- <https://en.wikipedia.org/wiki/Dependency_injection>
- <https://martinfowler.com/articles/injection.html>
- PL: <https://lukasz-socha.pl/php/wzorce-projektowe-cz-6-dependency-injection/> (PHP)
