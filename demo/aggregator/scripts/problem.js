// Pattern: Aggregator

console.log("%cFile: problem.js", "color: red");

{
  // One order was split into separate messages, one per item
  const messages = [
    { orderId: "A", item: "book", price: 40, total: 2 },
    { orderId: "B", item: "pen", price: 5, total: 1 },
    { orderId: "A", item: "lamp", price: 60, total: 2 },
  ];

  // The consumer sees every piece separately
  // and cannot tell whether the order is complete
  function handleInvoice(message) {
    console.log(`Invoice for order ${message.orderId}: ${message.price}`);
  }

  messages.forEach(handleInvoice);

  // Order "A" got two invoices, each with a partial amount
}
