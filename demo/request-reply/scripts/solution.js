// Pattern: Request-Reply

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

  const requests = new Channel();
  const replies = new Channel();

  // Replier: reads from the request channel, answers on the reply channel
  requests.subscribe((message) => {
    const { product, quantity } = message.body;
    replies.send({ body: { product, price: quantity * 10 } });
  });

  // Requester: listens on the reply channel...
  replies.subscribe((message) => {
    console.log("Requester received:", message.body);
  });

  // ...and sends the request
  requests.send({ body: { product: "book", quantity: 3 } });
}
