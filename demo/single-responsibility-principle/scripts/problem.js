// Pattern: Single Responsibility Principle

console.log("%cFile: problem.js", "color: red");

{
  // One class, three reasons to change: calculation, format, output
  class Report {
    constructor(orders) {
      this.orders = orders;
    }

    print() {
      // 1. business rule (changes when accounting asks)
      let total = 0;
      for (const order of this.orders) {
        total += order.price * order.quantity;
      }

      // 2. presentation (changes when marketing asks)
      const text = `Orders: ${this.orders.length}, total: ${total} PLN`;

      // 3. output (changes when operations ask)
      console.log(text);
    }
  }

  // Definition and execution are mixed too: the class is created and run in place
  new Report([
    { price: 10, quantity: 2 },
    { price: 5, quantity: 4 },
  ]).print();

  // How to get the total alone? How to render HTML? How to test without console?
}
