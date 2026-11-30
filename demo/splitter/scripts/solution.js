// Pattern: Splitter

console.log("%cFile: solution.js", "color: green");

{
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

  const orders = new Channel();
  const orderItems = new Channel();

  // Splitter: one composite message in, one message per item out
  orders.subscribe((message) => {
    const { orderId, items } = message.body;
    items.forEach((item, index) => {
      // The header lets an Aggregator put the order back together later
      const header = { orderId, sequence: index + 1, size: items.length };
      orderItems.send({ header, body: item });
    });
  });

  // Consumers handle a single item and know nothing about orders
  orderItems.subscribe((message) => {
    if (message.body.type === "book") {
      console.log("Bookstore reserves:", message.body.name, message.header);
    }
  });

  orderItems.subscribe((message) => {
    if (message.body.type === "game") {
      console.log("Game store reserves:", message.body.name, message.header);
    }
  });

  orders.send({
    body: {
      orderId: 7,
      items: [
        { type: "book", name: "Enterprise Integration Patterns" },
        { type: "game", name: "Chess" },
        { type: "book", name: "Refactoring" },
      ],
    },
  });
}
