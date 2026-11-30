// Pattern: Message Broker

console.log("%cFile: solution.js", "color: green");

{
  // The central hub: receives every message and delivers it
  // to all applications interested in a given topic
  class MessageBroker {
    constructor() {
      this.subscriptions = new Map();
    }
    subscribe(topic, handler) {
      const handlers = this.subscriptions.get(topic) || [];
      this.subscriptions.set(topic, [...handlers, handler]);
    }
    publish(topic, message) {
      const handlers = this.subscriptions.get(topic) || [];
      handlers.forEach((handler) => handler(message));
    }
  }

  const broker = new MessageBroker();

  // Receivers register on their own
  broker.subscribe("order.placed", (order) => {
    console.log("Billing: charge", order.id);
  });
  broker.subscribe("order.placed", (order) => {
    console.log("Shipping: schedule", order.id);
  });
  broker.subscribe("order.placed", (order) => {
    console.log("Mailer: confirm", order.id);
  });

  // The sender knows only the broker and the topic name
  class Shop {
    constructor(messageBroker) {
      this.messageBroker = messageBroker;
    }
    placeOrder(order) {
      this.messageBroker.publish("order.placed", order);
    }
  }

  const shop = new Shop(broker);

  // A new receiver does not touch the Shop class
  broker.subscribe("order.placed", (order) => {
    console.log("Analytics: track", order.id);
  });

  shop.placeOrder({ id: 1 });
}
