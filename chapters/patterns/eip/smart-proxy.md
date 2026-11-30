# Enterprise Integration Patterns / Smart Proxy

> PL: Inteligentny pośrednik

## Preview 🎉

- <a href="./demo/smart-proxy/">demo/smart-proxy</a>

## Description

Gdy usługa odsyła odpowiedzi na
[Return Address](chapters/patterns/eip/return-address.md) podany przez nadawcę,
odpowiedzi płyną prywatnymi kanałami. Monitoring widzi wspólny kanał żądań, ale
nie widzi odpowiedzi, więc nie zmierzy czasu obsługi ani nie wykryje żądań bez
odpowiedzi.

**Smart Proxy** staje między nadawcą a usługą. Przechwytuje żądanie, zapamiętuje
oryginalny adres zwrotny i podmienia go na własny kanał. Gdy usługa odpowie,
pośrednik robi swoje (pomiar, log, statystyki), odszukuje zapamiętany adres
i przekazuje odpowiedź dalej. Ani nadawca, ani usługa nie wiedzą, że ktoś stoi
pośrodku. To komunikatowy odpowiednik wzorca
[Proxy](chapters/patterns/sdp/sdps/proxy.md).

- Use Cases (kiedy stosować)
  - Pomiar czasu odpowiedzi usługi działającej w modelu
    [Request-Reply](chapters/patterns/eip/request-reply.md).
  - Wykrywanie żądań, na które nikt nie odpowiedział.
  - Zbieranie metryk dla
    [Control Bus](chapters/patterns/eip/control-bus.md) bez zmian w usłudze.
- Pros
  - Usługa i nadawcy zostają bez zmian.
  - Jedno miejsce na śledzenie par żądanie-odpowiedź.
  - Działa także wtedy, gdy każdy nadawca ma inny kanał odpowiedzi.
- Cons
  - Pośrednik trzyma stan (mapę żądań w toku), który trzeba czyścić, gdy
    odpowiedź nie przyjdzie.
  - Dodatkowy skok na drodze każdej wiadomości.
  - Awaria pośrednika zatrzymuje cały ruch do usługi.

## Diagram

```mermaid
sequenceDiagram
    participant Requester
    participant SmartProxy
    participant Service
    Requester->>SmartProxy: request, returnAddress = replies.client
    Note over SmartProxy: store the original return address
    SmartProxy->>Service: request, returnAddress = proxy.replies
    Service-->>SmartProxy: reply
    Note over SmartProxy: track the reply
    SmartProxy-->>Requester: reply on replies.client
```

## Example

### Problem - monitor nie widzi odpowiedzi

Monitor podsłuchuje wspólny kanał żądań, ale odpowiedź idzie prosto do klienta.
Żądanie na zawsze wygląda na nieobsłużone.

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
  "replies.client": new Channel(),
};

// Service: replies straight to the Return Address of the requester
channels.requests.subscribe((message) => {
  const header = { correlationId: message.header.id };
  const reply = { header, body: message.body.toUpperCase() };
  channels[message.header.returnAddress].send(reply);
});

channels["replies.client"].subscribe((message) => {
  console.log("Client received:", message.body);
});

// Monitor: sees the shared request channel...
const pending = new Set();
channels.requests.subscribe((message) => pending.add(message.header.id));
// ...but replies travel on private channels it knows nothing about

channels.requests.send({
  header: { id: 1, returnAddress: "replies.client" },
  body: "hello",
});

// The reply was delivered, yet the monitor still waits for it
console.log("Requests without a reply:", [...pending]);
```

### Solution - pośrednik podmienia adres zwrotny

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
  "proxy.requests": new Channel(),
  "proxy.replies": new Channel(),
  "service.requests": new Channel(),
  "replies.client": new Channel(),
};

// Service: unchanged, replies to the Return Address it was given
channels["service.requests"].subscribe((message) => {
  const header = { correlationId: message.header.id };
  const reply = { header, body: message.body.toUpperCase() };
  channels[message.header.returnAddress].send(reply);
});

class SmartProxy {
  constructor() {
    this.pending = new Map();
    channels["proxy.requests"].subscribe((m) => this.onRequest(m));
    channels["proxy.replies"].subscribe((m) => this.onReply(m));
  }
  onRequest(message) {
    // Store the original Return Address and put its own in its place
    this.pending.set(message.header.id, message.header.returnAddress);
    const header = { ...message.header, returnAddress: "proxy.replies" };
    channels["service.requests"].send({ ...message, header });
  }
  onReply(message) {
    // Track the reply, then forward it to the original requester
    const id = message.header.correlationId;
    const returnAddress = this.pending.get(id);
    if (!returnAddress) {
      // Unknown or already handled reply: nobody is waiting for it
      console.log("Proxy dropped an orphaned reply:", id);
      return;
    }
    this.pending.delete(id);
    console.log("Proxy tracked a reply to request:", id);
    channels[returnAddress].send(message);
  }
}

const proxy = new SmartProxy();

channels["replies.client"].subscribe((message) => {
  console.log("Client received:", message.body);
});

channels["proxy.requests"].send({
  header: { id: 1, returnAddress: "replies.client" },
  body: "hello",
});

console.log("Requests without a reply:", [...proxy.pending.keys()]);
```

## Resources

- <https://www.enterpriseintegrationpatterns.com/patterns/messaging/SmartProxy.html>
