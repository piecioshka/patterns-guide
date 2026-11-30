// Pattern: Wire Tap

console.log("%cFile: solution.js", "color: green");

{
  // Point-to-Point Channel: each message goes to exactly one consumer
  class Queue {
    constructor() {
      this.consumers = [];
      this.sent = 0;
    }
    subscribe(consumer) {
      this.consumers.push(consumer);
    }
    send(message) {
      const consumer = this.consumers[this.sent % this.consumers.length];
      this.sent += 1;
      consumer(message);
    }
  }

  const incomingOrders = new Queue();
  const orders = new Queue();
  const audit = new Queue();

  // Wire Tap: forwards each message untouched and publishes a copy
  incomingOrders.subscribe((message) => {
    orders.send(message);
    audit.send(structuredClone(message)); // deep copy, body included
  });

  orders.subscribe((message) => {
    console.log("Billing charges order:", message.body.id);
  });

  // The inspector listens on its own channel and steals nothing
  audit.subscribe((message) => {
    console.log("Audit log sees order:", message.body.id);
  });

  [1, 2, 3, 4].forEach((id) => incomingOrders.send({ body: { id } }));
}
