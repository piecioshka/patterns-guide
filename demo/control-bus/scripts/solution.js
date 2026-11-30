// Pattern: Control Bus

console.log("%cFile: solution.js", "color: green");

{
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
}
