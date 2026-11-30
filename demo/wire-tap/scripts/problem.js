// Pattern: Wire Tap

console.log("%cFile: problem.js", "color: red");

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

  const orders = new Queue();

  orders.subscribe((message) => {
    console.log("Billing charges order:", message.body.id);
  });

  // Somebody wants to inspect the traffic and adds a second consumer
  orders.subscribe((message) => {
    console.log("Audit log sees order:", message.body.id);
  });

  [1, 2, 3, 4].forEach((id) => orders.send({ body: { id } }));

  // Orders 2 and 4 were never charged, the audit consumer took them
}
