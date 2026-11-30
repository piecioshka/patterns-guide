# Enterprise Integration Patterns / Control Bus

> PL: Szyna sterująca

## Preview 🎉

- <a href="./demo/control-bus/">demo/control-bus</a>

## Description

**Control Bus** to osobny kanał, którym płyną wiadomości sterujące, a nie dane
biznesowe. Przez niego zarządza się rozproszonym systemem: wstrzymuje
i wznawia komponenty, zmienia konfigurację, zbiera statusy, statystyki
i błędy. Używa tego samego mechanizmu wiadomości co reszta systemu, tylko na
innych kanałach.

Dzięki temu narzędzie administracyjne nie musi znać każdego komponentu
z osobna ani sięgać do jego wnętrza. Wysyła polecenie na szynę, a każdy
komponent sam wie, jak je wykonać.

- Use Cases (kiedy stosować)
  - Monitoring: heartbeat, statystyki przepustowości, zgłaszanie wyjątków.
  - Zmiana konfiguracji w locie (np. reguł routingu) bez restartu.
  - Wstrzymywanie i wznawianie odbiorców podczas wdrożenia albo awarii.
  - Wstrzykiwanie [Test Message](chapters/patterns/eip/test-message.md)
    i podsłuch przez [Wire Tap](chapters/patterns/eip/wire-tap.md).
- Pros
  - Jedno miejsce i jeden protokół do zarządzania wszystkimi komponentami.
  - Ruch sterujący nie miesza się z ruchem biznesowym.
  - Nowy komponent wystarczy podłączyć do szyny.
- Cons
  - Kanał o dużych uprawnieniach: wymaga zabezpieczenia przed nieuprawnionymi
    poleceniami.
  - Każdy komponent musi obsłużyć dodatkowy rodzaj wiadomości.
  - Awaria szyny odbiera kontrolę nad systemem, choć dane dalej płyną.

## Diagram

```mermaid
flowchart LR
    P[Producer] -->|business messages| O[orders component]
    O -->|business messages| E[emails component]
    A[Admin console] -->|commands| CB[Control Bus]
    CB -->|"pause / resume / status"| O
    CB -->|"pause / resume / status"| E
```

## Example

### Problem - narzędzie administracyjne zna wnętrze każdego komponentu

Każdy komponent wstrzymuje się inaczej i inaczej nazywa swoje liczniki.
Kod zarządzający musi mieć referencję do każdego z nich.

```js
class OrderConsumer {
  constructor() {
    this.paused = false;
    this.handled = 0;
  }
  handle(message) {
    if (!this.paused) this.handled++;
  }
}

class EmailSender {
  constructor() {
    this.enabled = true;
    this.sentCount = 0;
  }
  send(message) {
    if (this.enabled) this.sentCount++;
  }
}

const orders = new OrderConsumer();
const emails = new EmailSender();

orders.handle({ id: 1 });
emails.send({ to: "john@example.com" });

// The admin tool needs a reference to every component
// and has to know the internals of each of them
orders.paused = true;
emails.enabled = false;
console.log({ orders: orders.handled, emails: emails.sentCount });

// Every new component means another special case here
```

### Solution - polecenia idą osobnym kanałem

```js
// A separate channel that carries control messages, not business data
class ControlBus {
  constructor() {
    this.components = [];
  }
  register(component) {
    this.components.push(component);
  }
  send(command) {
    this.components
      .filter(({ name }) => command.target === "*" || command.target === name)
      .forEach((component) => component.control(command));
  }
}

class Component {
  constructor(name, controlBus) {
    this.name = name;
    this.paused = false;
    this.handled = 0;
    controlBus.register(this);
  }

  // Business messages
  handle(message) {
    if (!this.paused) this.handled++;
  }

  // Control messages
  control({ command }) {
    if (command === "pause") this.paused = true;
    if (command === "resume") this.paused = false;
    if (command === "status") {
      console.log(`[status] ${this.name}`, {
        paused: this.paused,
        handled: this.handled,
      });
    }
  }
}

const controlBus = new ControlBus();
const orders = new Component("orders", controlBus);
const emails = new Component("emails", controlBus);

orders.handle({ id: 1 });
emails.handle({ to: "john@example.com" });

// The admin tool talks only to the bus, using the same commands for all
controlBus.send({ target: "emails", command: "pause" });
emails.handle({ to: "kate@example.com" });
controlBus.send({ target: "*", command: "status" });
```

## Resources

- <https://www.enterpriseintegrationpatterns.com/patterns/messaging/ControlBus.html>
