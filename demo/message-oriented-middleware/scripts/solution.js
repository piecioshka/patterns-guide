// Pattern: Message-oriented Middleware

console.log("%cFile: solution.js", "color: green");

{
  // The channel lives outside of both applications
  // and keeps the messages until somebody receives them
  class MessageQueue {
    constructor() {
      this.messages = [];
      this.consumer = null;
    }
    send(message) {
      this.messages.push(message);
      this.deliver();
    }
    connect(consumer) {
      this.consumer = consumer;
      this.deliver();
    }
    deliver() {
      while (this.consumer && this.messages.length > 0) {
        // Remove the message only after the consumer handled it (ack),
        // so an error in the consumer does not lose it
        this.consumer(this.messages[0]);
        this.messages.shift();
      }
    }
  }

  const orderQueue = new MessageQueue();

  // The sender knows only the channel and the message format
  function placeOrder(orderId, amount) {
    // A self-contained message: everything the receiver needs is inside
    orderQueue.send({ type: "order.placed", body: { orderId, amount } });
    console.log(`Order ${orderId} accepted`);
  }

  // The receiver is still offline, yet nothing fails
  placeOrder(1, 100);
  placeOrder(2, 250);

  // The receiver shows up later and gets all waiting messages
  orderQueue.connect((message) => {
    const { orderId, amount } = message.body;
    console.log(`Charged ${amount} for order ${orderId}`);
  });
}
