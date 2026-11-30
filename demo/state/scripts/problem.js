// Pattern: State

console.log("%cFile: problem.js", "color: red");

{
  class Order {
    constructor() {
      this.status = "new";
    }
    pay() {
      if (this.status === "new") {
        this.status = "paid";
        console.log("Order paid");
      } else if (this.status === "paid") {
        console.log("Order is already paid");
      } else if (this.status === "shipped") {
        console.log("Order is already shipped");
      }
    }
    ship() {
      if (this.status === "new") {
        console.log("Pay for the order first");
      } else if (this.status === "paid") {
        this.status = "shipped";
        console.log("Order shipped");
      } else if (this.status === "shipped") {
        console.log("Order is already shipped");
      }
    }
  }

  const order = new Order();
  order.ship();
  order.pay();
  order.pay();
  order.ship();
  order.ship();

  // A new status (e.g. "cancelled") = a new branch in EVERY method.
}
