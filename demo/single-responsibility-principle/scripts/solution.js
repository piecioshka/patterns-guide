// Pattern: Single Responsibility Principle

console.log("%cFile: solution.js", "color: green");

{
  // Definitions: each piece has exactly one reason to change

  // 1. business rule
  function calculateTotal(orders) {
    return orders.reduce(
      (total, order) => total + order.price * order.quantity,
      0,
    );
  }

  // 2. presentation
  function formatReport(count, total) {
    return `Orders: ${count}, total: ${total} PLN`;
  }

  // 3. output
  class ConsolePrinter {
    print(text) {
      console.log(text);
    }
  }

  // Execution: the only place that knows how the pieces fit together
  function main() {
    const orders = [
      { price: 10, quantity: 2 },
      { price: 5, quantity: 4 },
    ];

    const total = calculateTotal(orders);
    const text = formatReport(orders.length, total);
    new ConsolePrinter().print(text);
  }

  main();
}
