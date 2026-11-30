// Pattern: Dependency Inversion Principle

console.log("%cFile: solution.js", "color: green");

{
  // Abstraction owned by the high-level module: "something with save(order)"

  // High-level policy depends only on the abstraction
  class OrderService {
    constructor(orderRepository) {
      this.orderRepository = orderRepository;
    }
    placeOrder(order) {
      if (order.total <= 0) {
        throw new Error("Order total must be positive");
      }
      this.orderRepository.save(order);
    }
  }

  // Details implement the abstraction (the dependency arrow is inverted)
  class MySqlOrderRepository {
    save(order) {
      console.log("MySQL: INSERT INTO orders", order);
    }
  }

  class InMemoryOrderRepository {
    constructor() {
      this.orders = [];
    }
    save(order) {
      this.orders.push(order);
    }
  }

  // Production wiring
  new OrderService(new MySqlOrderRepository()).placeOrder({
    id: 1,
    total: 120,
  });

  // Test wiring: the same service, no database needed
  const repository = new InMemoryOrderRepository();
  new OrderService(repository).placeOrder({ id: 2, total: 80 });
  console.log({ saved: repository.orders.length });
}
