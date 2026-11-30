// Pattern: Correlation Identifier

console.log("%cFile: problem.js", "color: red");

{
  const prices = { book: 40, lamp: 60 };

  // The service is asynchronous: replies may come back in any order
  class PriceService {
    constructor() {
      this.requests = [];
    }
    send(request) {
      this.requests.push(request);
    }
    flush(onReply) {
      this.requests
        .reverse()
        .forEach((request) => onReply({ price: prices[request.product] }));
    }
  }

  const service = new PriceService();
  const asked = [];

  function askForPrice(product) {
    asked.push(product);
    service.send({ product });
  }

  function onReply(reply) {
    // A guess: replies arrive in the same order as requests
    const product = asked.shift();
    console.log(`${product} costs ${reply.price}`);
  }

  askForPrice("book");
  askForPrice("lamp");
  service.flush(onReply);

  // "book costs 60" and "lamp costs 40" - the replies were mixed up
}
