// Pattern: Aggregator

console.log("%cFile: solution.js", "color: green");

{
  const messages = [
    { orderId: "A", item: "book", price: 40, total: 2 },
    { orderId: "B", item: "pen", price: 5, total: 1 },
    { orderId: "A", item: "lamp", price: 60, total: 2 },
  ];

  class Aggregator {
    constructor(onComplete) {
      this.onComplete = onComplete;
      this.groups = new Map();
    }

    handle(message) {
      // Correlation: messages with the same orderId belong together
      const group = this.groups.get(message.orderId) || [];
      group.push(message);
      this.groups.set(message.orderId, group);

      // Completeness condition: wait until all pieces have arrived
      if (group.length < message.total) return;
      this.groups.delete(message.orderId);

      // Aggregation algorithm: merge the pieces into a single message
      this.onComplete({
        orderId: message.orderId,
        items: group.map((piece) => piece.item),
        amount: group.reduce((sum, piece) => sum + piece.price, 0),
      });
    }
  }

  function handleInvoice(order) {
    const items = order.items.join(", ");
    console.log(
      `Invoice for order ${order.orderId}: ${order.amount} (${items})`,
    );
  }

  const aggregator = new Aggregator(handleInvoice);
  messages.forEach((message) => aggregator.handle(message));
}
