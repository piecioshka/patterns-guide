# Enterprise Integration Patterns / Content-based Router

> PL: Router oparty na treści

## Preview 🎉

- <a href="./demo/content-based-router/">demo/content-based-router</a>

## Description

**Content-based Router** ogląda treść wiadomości i na tej podstawie wysyła ją
do jednego z kilku kanałów. Nadawca wrzuca wszystko w jedno miejsce i nie musi
wiedzieć, kto obsługuje który rodzaj wiadomości. Reguły (np. "zamówienia na
widgety idą do magazynu A") mieszkają w routerze, a nie w każdym nadawcy
z osobna.

Router nie zmienia wiadomości, tylko wybiera dla niej drogę. Warto mieć też
kanał domyślny na wiadomości, do których nie pasuje żadna reguła, żeby nie
znikały po cichu.

- Use Cases (kiedy stosować)
  - Jedna logiczna operacja (np. złożenie zamówienia) jest obsługiwana przez
    różne systemy w zależności od danych w wiadomości.
  - Wielu nadawców powiela te same warunki `if/else` wybierające odbiorcę.
  - Odbiorcy często się zmieniają i nie chcesz przy każdej zmianie ruszać
    nadawców.
- Pros
  - Nadawca zna jeden adres; reguły routingu są w jednym miejscu.
  - Nowy odbiorca to nowa reguła, zgodnie z
    [Open-Closed Principle](chapters/patterns/solid/open-closed-principle.md).
  - Odbiorcy nie muszą odfiltrowywać cudzych wiadomości.
- Cons
  - Router musi znać wszystkich odbiorców i rozumieć format wiadomości.
  - Przy często zmieniających się regułach staje się wąskim gardłem
    utrzymania (wtedy lepsza bywa subskrypcja po stronie odbiorców, np.
    [Message Broker](chapters/patterns/eip/message-broker.md)).
  - Dodatkowy krok po drodze: kolejny element, który może zawieść.

## Diagram

```mermaid
flowchart LR
    S1[Web shop] --> R{Content-based Router}
    S2[Mobile app] --> R
    R -->|"type = widget"| W[widgets queue]
    R -->|"type = gadget"| G[gadgets queue]
    R -->|other| I[invalid queue]
```

## Example

### Problem - każdy nadawca zna reguły routingu

Każdy nadawca sam wybiera kolejkę. Reguły są powielone, a zamówienie
nieznanego typu po prostu znika.

```js
class Channel {
  constructor(name) {
    this.name = name;
  }
  send(message) {
    console.log(`[${this.name}]`, message);
  }
}

const widgetQueue = new Channel("widgets");
const gadgetQueue = new Channel("gadgets");

// Every sender has to know all the queues and the routing rules
function placeOrderFromWebShop(order) {
  if (order.type === "widget") widgetQueue.send(order);
  else if (order.type === "gadget") gadgetQueue.send(order);
}

function placeOrderFromMobileApp(order) {
  if (order.type === "widget") widgetQueue.send(order);
  else if (order.type === "gadget") gadgetQueue.send(order);
}

placeOrderFromWebShop({ id: 1, type: "widget" });
placeOrderFromMobileApp({ id: 2, type: "gadget" });
placeOrderFromMobileApp({ id: 3, type: "gizmo" });

// The "gizmo" order silently disappeared,
// and a new product type means editing every sender
```

### Solution - router wybiera kanał na podstawie treści

```js
class Channel {
  constructor(name) {
    this.name = name;
  }
  send(message) {
    console.log(`[${this.name}]`, message);
  }
}

class ContentBasedRouter {
  constructor(fallbackChannel) {
    this.routes = [];
    this.fallbackChannel = fallbackChannel;
  }

  when(predicate, channel) {
    this.routes.push({ predicate, channel });
    return this;
  }

  // The router reads the message content and picks one channel
  send(message) {
    const route = this.routes.find(({ predicate }) => predicate(message));
    const channel = route ? route.channel : this.fallbackChannel;
    channel.send(message);
  }
}

const orders = new ContentBasedRouter(new Channel("invalid"))
  .when((order) => order.type === "widget", new Channel("widgets"))
  .when((order) => order.type === "gadget", new Channel("gadgets"));

// Senders know a single destination and no routing rules
function placeOrderFromWebShop(order) {
  orders.send(order);
}

function placeOrderFromMobileApp(order) {
  orders.send(order);
}

placeOrderFromWebShop({ id: 1, type: "widget" });
placeOrderFromMobileApp({ id: 2, type: "gadget" });
placeOrderFromMobileApp({ id: 3, type: "gizmo" });
```

## Resources

- <https://www.enterpriseintegrationpatterns.com/patterns/messaging/ContentBasedRouter.html>
