// Pattern: Content-based Router

console.log("%cFile: solution.js", "color: green");

{
  class Channel {
    constructor(name) {
      this.name = name;
    }
    send(message) {
      console.log(`[${this.name}]`, message);
    }
  }

  class ContentBasedRouter {
    constructor(fallbackChannel) {
      this.routes = [];
      this.fallbackChannel = fallbackChannel;
    }

    when(predicate, channel) {
      this.routes.push({ predicate, channel });
      return this;
    }

    // The router reads the message content and picks one channel
    send(message) {
      const route = this.routes.find(({ predicate }) => predicate(message));
      const channel = route ? route.channel : this.fallbackChannel;
      channel.send(message);
    }
  }

  const orders = new ContentBasedRouter(new Channel("invalid"))
    .when((order) => order.type === "widget", new Channel("widgets"))
    .when((order) => order.type === "gadget", new Channel("gadgets"));

  // Senders know a single destination and no routing rules
  function placeOrderFromWebShop(order) {
    orders.send(order);
  }

  function placeOrderFromMobileApp(order) {
    orders.send(order);
  }

  placeOrderFromWebShop({ id: 1, type: "widget" });
  placeOrderFromMobileApp({ id: 2, type: "gadget" });
  placeOrderFromMobileApp({ id: 3, type: "gizmo" });
}
