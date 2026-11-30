// Pattern: Smart Proxy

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

  const channels = {
    "proxy.requests": new Channel(),
    "proxy.replies": new Channel(),
    "service.requests": new Channel(),
    "replies.client": new Channel(),
  };

  // Service: unchanged, replies to the Return Address it was given
  channels["service.requests"].subscribe((message) => {
    const header = { correlationId: message.header.id };
    const reply = { header, body: message.body.toUpperCase() };
    channels[message.header.returnAddress].send(reply);
  });

  class SmartProxy {
    constructor() {
      this.pending = new Map();
      channels["proxy.requests"].subscribe((m) => this.onRequest(m));
      channels["proxy.replies"].subscribe((m) => this.onReply(m));
    }
    onRequest(message) {
      // Store the original Return Address and put its own in its place
      this.pending.set(message.header.id, message.header.returnAddress);
      const header = { ...message.header, returnAddress: "proxy.replies" };
      channels["service.requests"].send({ ...message, header });
    }
    onReply(message) {
      // Track the reply, then forward it to the original requester
      const id = message.header.correlationId;
      const returnAddress = this.pending.get(id);
      if (!returnAddress) {
        // Unknown or already handled reply: nobody is waiting for it
        console.log("Proxy dropped an orphaned reply:", id);
        return;
      }
      this.pending.delete(id);
      console.log("Proxy tracked a reply to request:", id);
      channels[returnAddress].send(message);
    }
  }

  const proxy = new SmartProxy();

  channels["replies.client"].subscribe((message) => {
    console.log("Client received:", message.body);
  });

  channels["proxy.requests"].send({
    header: { id: 1, returnAddress: "replies.client" },
    body: "hello",
  });

  console.log("Requests without a reply:", [...proxy.pending.keys()]);
}
