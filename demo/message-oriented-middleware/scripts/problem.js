// Pattern: Message-oriented Middleware

console.log("%cFile: problem.js", "color: red");

{
  class BillingService {
    constructor() {
      this.online = false;
    }
    charge(orderId, amount) {
      if (!this.online) throw new Error("BillingService is offline");
      console.log(`Charged ${amount} for order ${orderId}`);
    }
  }

  const billing = new BillingService();

  // A direct call: the receiver must be reachable right now,
  // and the sender must know where it lives and what its API looks like
  function placeOrder(orderId, amount) {
    billing.charge(orderId, amount);
  }

  try {
    placeOrder(1, 100);
  } catch (error) {
    console.log("Order 1 is lost:", error.message);
  }

  billing.online = true;

  // The service is back, but nobody remembers order 1
}
