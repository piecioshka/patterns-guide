// Pattern: Splitter

console.log("%cFile: problem.js", "color: red");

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

  // Every consumer gets the whole order and has to dig through it
  orders.subscribe((message) => {
    message.body.items
      .filter((item) => item.type === "book")
      .forEach((item) => console.log("Bookstore reserves:", item.name));
  });

  orders.subscribe((message) => {
    message.body.items
      .filter((item) => item.type === "game")
      .forEach((item) => console.log("Game store reserves:", item.name));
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

  // Each consumer repeats the same loop and depends on the order structure
}
