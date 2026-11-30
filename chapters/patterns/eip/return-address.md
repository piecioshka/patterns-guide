# Enterprise Integration Patterns / Return Address

> PL: Adres zwrotny

## Preview 🎉

- <a href="./demo/return-address/">demo/return-address</a>

## Description

W [Request-Reply](chapters/patterns/eip/request-reply.md) odbiorca żądania musi
wiedzieć, dokąd odesłać odpowiedź. Jeśli ma ten kanał wpisany na sztywno, to
obsłuży poprawnie tylko jednego nadawcę. **Return Address** działa jak adres
nadawcy na kopercie: żądanie niesie w nagłówku nazwę kanału, na który ma trafić
odpowiedź.

Replier nie zna nadawców i nie zgaduje. Czyta adres z wiadomości i tam wysyła
wynik. Każdy nadawca może mieć własny kanał odpowiedzi, a nawet inny kanał dla
każdego żądania.

- Use Cases (kiedy stosować)
  - Z jednej usługi korzysta wielu nadawców (np. aplikacja webowa i mobilna).
  - Odpowiedź ma trafić do kogoś innego niż nadawca żądania.
  - Nadawca tworzy tymczasowy kanał odpowiedzi na czas jednej rozmowy.
- Pros
  - Replier nie zależy od konkretnych nadawców, nowy nadawca nie wymaga zmian
    w usłudze.
  - Nadawca sam decyduje, gdzie chce dostać odpowiedź.
  - Dobrze łączy się z
    [Correlation Identifier](chapters/patterns/eip/correlation-identifier.md):
    adres mówi dokąd, identyfikator mówi do którego żądania.
- Cons
  - Każde żądanie musi mieć poprawnie wypełniony nagłówek.
  - Błędny albo nieistniejący adres oznacza zgubioną odpowiedź.
  - Odpowiedzi płyną prywatnymi kanałami, więc trudniej je obserwować
    ([Smart Proxy](chapters/patterns/eip/smart-proxy.md)).

## Diagram

```mermaid
sequenceDiagram
    participant WebApp
    participant MobileApp
    participant Replier
    WebApp->>Replier: request, returnAddress = replies.web
    MobileApp->>Replier: request, returnAddress = replies.mobile
    Replier-->>WebApp: reply on replies.web
    Replier-->>MobileApp: reply on replies.mobile
```

## Example

### Problem - kanał odpowiedzi wpisany na sztywno

Usługa odsyła wszystko na kanał aplikacji webowej. Aplikacja mobilna nie
dostaje swojej odpowiedzi, a webowa dostaje cudzą.

```js
class Channel {
  constructor() {
    this.handlers = [];
  }
  subscribe(handler) {
    this.handlers.push(handler);
  }
  send(message) {
    this.handlers.forEach((handler) => handler(message));
  }
}

const channels = {
  requests: new Channel(),
  "replies.web": new Channel(),
  "replies.mobile": new Channel(),
};

channels["replies.web"].subscribe((message) => {
  console.log("Web app received:", message.body);
});
channels["replies.mobile"].subscribe((message) => {
  console.log("Mobile app received:", message.body);
});

// Replier: the reply channel is hardcoded
channels.requests.subscribe((message) => {
  const reply = { body: `Hello, ${message.body.user}!` };
  channels["replies.web"].send(reply);
});

channels.requests.send({ body: { user: "web user" } });
channels.requests.send({ body: { user: "mobile user" } });

// The mobile app never gets its reply, the web app gets both
```

### Solution - żądanie niesie adres zwrotny

```js
class Channel {
  constructor() {
    this.handlers = [];
  }
  subscribe(handler) {
    this.handlers.push(handler);
  }
  send(message) {
    this.handlers.forEach((handler) => handler(message));
  }
}

const channels = {
  requests: new Channel(),
  "replies.web": new Channel(),
  "replies.mobile": new Channel(),
};

channels["replies.web"].subscribe((message) => {
  console.log("Web app received:", message.body);
});
channels["replies.mobile"].subscribe((message) => {
  console.log("Mobile app received:", message.body);
});

// Replier: sends the reply wherever the request asks for it
channels.requests.subscribe((message) => {
  const reply = { body: `Hello, ${message.body.user}!` };
  channels[message.header.returnAddress].send(reply);
});

// Requesters: each request carries its own Return Address
channels.requests.send({
  header: { returnAddress: "replies.web" },
  body: { user: "web user" },
});
channels.requests.send({
  header: { returnAddress: "replies.mobile" },
  body: { user: "mobile user" },
});
```

## Resources

- <https://www.enterpriseintegrationpatterns.com/patterns/messaging/ReturnAddress.html>
- <https://camel.apache.org/components/latest/eips/return-address.html>
