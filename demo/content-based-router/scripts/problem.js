// Pattern: Content-based Router

console.log("%cFile: problem.js", "color: red");

{
  class Channel {
    constructor(name) {
      this.name = name;
    }
    send(message) {
      console.log(`[${this.name}]`, message);
    }
  }

  const widgetQueue = new Channel("widgets");
  const gadgetQueue = new Channel("gadgets");

  // Every sender has to know all the queues and the routing rules
  function placeOrderFromWebShop(order) {
    if (order.type === "widget") widgetQueue.send(order);
    else if (order.type === "gadget") gadgetQueue.send(order);
  }

  function placeOrderFromMobileApp(order) {
    if (order.type === "widget") widgetQueue.send(order);
    else if (order.type === "gadget") gadgetQueue.send(order);
  }

  placeOrderFromWebShop({ id: 1, type: "widget" });
  placeOrderFromMobileApp({ id: 2, type: "gadget" });
  placeOrderFromMobileApp({ id: 3, type: "gizmo" });

  // The "gizmo" order silently disappeared,
  // and a new product type means editing every sender
}
