// Pattern: Message Broker

console.log("%cFile: problem.js", "color: red");

{
  class Billing {
    charge(order) {
      console.log("Billing: charge", order.id);
    }
  }

  class Shipping {
    schedule(order) {
      console.log("Shipping: schedule", order.id);
    }
  }

  class Mailer {
    sendConfirmation(order) {
      console.log("Mailer: confirm", order.id);
    }
  }

  // The sender knows every receiver and the API of each of them
  class Shop {
    constructor(billing, shipping, mailer) {
      this.billing = billing;
      this.shipping = shipping;
      this.mailer = mailer;
    }
    placeOrder(order) {
      this.billing.charge(order);
      this.shipping.schedule(order);
      this.mailer.sendConfirmation(order);
    }
  }

  const shop = new Shop(new Billing(), new Shipping(), new Mailer());
  shop.placeOrder({ id: 1 });

  // A new receiver (e.g. analytics) means changing the Shop class
}
