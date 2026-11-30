// Pattern: State

console.log("%cFile: solution.js", "color: green");

{
  // Each state is a separate class with the same set of methods.
  class NewState {
    pay(order) {
      console.log("Order paid");
      order.setState(new PaidState());
    }
    ship() {
      console.log("Pay for the order first");
    }
  }

  class PaidState {
    pay() {
      console.log("Order is already paid");
    }
    ship(order) {
      console.log("Order shipped");
      order.setState(new ShippedState());
    }
  }

  class ShippedState {
    pay() {
      console.log("Order is already shipped");
    }
    ship() {
      console.log("Order is already shipped");
    }
  }

  // Context: delegates the behavior to the current state.
  class Order {
    constructor() {
      this.state = new NewState();
    }
    setState(state) {
      this.state = state;
    }
    pay() {
      this.state.pay(this);
    }
    ship() {
      this.state.ship(this);
    }
  }

  const order = new Order();
  order.ship(); // 'Pay for the order first'
  order.pay(); // 'Order paid'
  order.pay(); // 'Order is already paid'
  order.ship(); // 'Order shipped'
  order.ship(); // 'Order is already shipped'

  // A new status = a new class, the existing ones stay untouched.
}
