// Pattern: Scatter-Gather

console.log("%cFile: solution.js", "color: green");

{
  class Channel {
    constructor() {
      this.handlers = [];
    }
    subscribe(handler) {
      this.handlers.push(handler);
    }
    send(message) {
      this.handlers.forEach((handler) => handler(message));
    }
  }

  const quoteRequests = new Channel(); // broadcast to all subscribers
  const quoteReplies = new Channel();

  // Vendors subscribe on their own, the requester does not know them
  const prices = { A: 120, B: 95, C: 80 };
  Object.keys(prices).forEach((vendor) => {
    quoteRequests.subscribe(() => {
      quoteReplies.send({ body: { vendor, price: prices[vendor] } });
    });
  });

  // Aggregator: gathers the replies and reduces them to a single message
  class Aggregator {
    constructor() {
      this.quotes = [];
    }
    add(message) {
      this.quotes.push(message.body);
    }
    // Returns the cheapest quote (null when nobody answered)
    // and starts fresh, so the next request does not mix replies
    best() {
      const quotes = this.quotes;
      this.quotes = [];
      return quotes.reduce((best, quote) => {
        return best === null || quote.price < best.price ? quote : best;
      }, null);
    }
  }

  const aggregator = new Aggregator();
  quoteReplies.subscribe((message) => aggregator.add(message));

  // Scatter: one broadcast instead of a call per vendor
  quoteRequests.send({ body: { product: "laptop" } });

  // Gather: a single, combined answer
  console.log("Best quote:", aggregator.best());
}
