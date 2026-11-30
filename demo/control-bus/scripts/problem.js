// Pattern: Control Bus

console.log("%cFile: problem.js", "color: red");

{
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
}
