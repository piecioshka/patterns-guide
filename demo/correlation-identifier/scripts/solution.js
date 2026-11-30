// Pattern: Correlation Identifier

console.log("%cFile: solution.js", "color: green");

{
  const prices = { book: 40, lamp: 60 };

  class PriceService {
    constructor() {
      this.requests = [];
    }
    send(request) {
      this.requests.push(request);
    }
    flush(onReply) {
      this.requests.reverse().forEach((request) =>
        onReply({
          // The reply carries the identifier of the request it answers
          correlationId: request.messageId,
          price: prices[request.product],
        }),
      );
    }
  }

  const service = new PriceService();
  const pending = new Map();
  let nextMessageId = 1;

  function askForPrice(product) {
    const messageId = nextMessageId++;
    pending.set(messageId, product);
    service.send({ messageId, product });
  }

  function onReply(reply) {
    // No guessing: the identifier tells which request this reply belongs to
    const product = pending.get(reply.correlationId);
    pending.delete(reply.correlationId);
    console.log(`${product} costs ${reply.price}`);
  }

  askForPrice("book");
  askForPrice("lamp");
  service.flush(onReply);
}
