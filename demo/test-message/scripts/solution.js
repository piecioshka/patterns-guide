// Pattern: Test Message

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

  const requests = new Channel();
  const results = new Channel();
  const invoices = new Channel();
  const testResults = new Channel();

  // Processor: adds 23% VAT, but somebody left an outdated rate here
  requests.subscribe((message) => {
    const gross = Math.round(message.body.net * 1.22);
    results.send({ header: message.header, body: { gross } });
  });

  // Test Message Separator: routes test results away from real ones
  results.subscribe((message) => {
    const output = message.header.test ? testResults : invoices;
    output.send(message);
  });

  invoices.subscribe((message) => {
    console.log("Invoice issued with gross price:", message.body.gross);
  });

  // Test Data Verifier: compares the actual result with the expected one
  const expected = { gross: 123 };
  testResults.subscribe((message) => {
    const healthy = message.body.gross === expected.gross;
    console.log("Is processor healthy?", healthy, {
      expected: expected.gross,
      actual: message.body.gross,
    });
  });

  // Test Data Generator + Injector: a tagged message in the regular stream
  requests.send({ header: { test: true }, body: { net: 100 } });

  requests.send({ header: {}, body: { net: 200 } });
}
