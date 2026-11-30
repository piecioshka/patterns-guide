// Pattern: Dependency Inversion Principle

console.log("%cFile: problem.js", "color: red");

{
  // Low-level detail
  class MySqlDatabase {
    insert(table, row) {
      console.log(`MySQL: INSERT INTO ${table}`, row);
    }
  }

  // High-level policy depends directly on the detail
  class OrderService {
    constructor() {
      this.database = new MySqlDatabase();
    }
    placeOrder(order) {
      if (order.total <= 0) {
        throw new Error("Order total must be positive");
      }
      this.database.insert("orders", order);
    }
  }

  new OrderService().placeOrder({ id: 1, total: 120 });

  // Switching to another storage means editing OrderService.
  // Testing the "total must be positive" rule needs a real database.
}
