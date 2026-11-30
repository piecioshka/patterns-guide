// Pattern: Smart Proxy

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

  const channels = {
    requests: new Channel(),
    "replies.client": new Channel(),
  };

  // Service: replies straight to the Return Address of the requester
  channels.requests.subscribe((message) => {
    const header = { correlationId: message.header.id };
    const reply = { header, body: message.body.toUpperCase() };
    channels[message.header.returnAddress].send(reply);
  });

  channels["replies.client"].subscribe((message) => {
    console.log("Client received:", message.body);
  });

  // Monitor: sees the shared request channel...
  const pending = new Set();
  channels.requests.subscribe((message) => pending.add(message.header.id));
  // ...but replies travel on private channels it knows nothing about

  channels.requests.send({
    header: { id: 1, returnAddress: "replies.client" },
    body: "hello",
  });

  // The reply was delivered, yet the monitor still waits for it
  console.log("Requests without a reply:", [...pending]);
}
