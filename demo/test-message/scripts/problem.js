// Pattern: Test Message

console.log("%cFile: problem.js", "color: red");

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

  const requests = new Channel();
  const results = new Channel();

  // Processor: adds 23% VAT, but somebody left an outdated rate here
  const processor = {
    isAlive: () => true,
    process(message) {
      const gross = Math.round(message.body.net * 1.22);
      results.send({ header: message.header, body: { gross } });
    },
  };
  requests.subscribe((message) => processor.process(message));

  results.subscribe((message) => {
    console.log("Invoice issued with gross price:", message.body.gross);
  });

  // Monitor: checks only if the processor responds at all
  console.log("Is processor alive?", processor.isAlive());

  requests.send({ header: {}, body: { net: 200 } });

  // The heartbeat is fine, but customers get wrong invoices (244, not 246)
}
