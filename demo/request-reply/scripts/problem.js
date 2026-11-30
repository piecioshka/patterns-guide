// Pattern: Request-Reply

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

  const requests = new Channel();

  // Replier: computes the price, but has no channel to send it back
  requests.subscribe((message) => {
    const price = message.body.quantity * 10;
    console.log("Replier computed:", { price });
  });

  // Requester: a channel is one-way, so nothing comes back
  const reply = requests.send({ body: { product: "book", quantity: 3 } });
  console.log("Requester received:", { reply });

  // How can the requester get the price?
}
