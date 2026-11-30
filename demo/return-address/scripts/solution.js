// Pattern: Return Address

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
    requests: new Channel(),
    "replies.web": new Channel(),
    "replies.mobile": new Channel(),
  };

  channels["replies.web"].subscribe((message) => {
    console.log("Web app received:", message.body);
  });
  channels["replies.mobile"].subscribe((message) => {
    console.log("Mobile app received:", message.body);
  });

  // Replier: sends the reply wherever the request asks for it
  channels.requests.subscribe((message) => {
    const reply = { body: `Hello, ${message.body.user}!` };
    channels[message.header.returnAddress].send(reply);
  });

  // Requesters: each request carries its own Return Address
  channels.requests.send({
    header: { returnAddress: "replies.web" },
    body: { user: "web user" },
  });
  channels.requests.send({
    header: { returnAddress: "replies.mobile" },
    body: { user: "mobile user" },
  });
}
