// Pattern: Return Address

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
    "replies.web": new Channel(),
    "replies.mobile": new Channel(),
  };

  channels["replies.web"].subscribe((message) => {
    console.log("Web app received:", message.body);
  });
  channels["replies.mobile"].subscribe((message) => {
    console.log("Mobile app received:", message.body);
  });

  // Replier: the reply channel is hardcoded
  channels.requests.subscribe((message) => {
    const reply = { body: `Hello, ${message.body.user}!` };
    channels["replies.web"].send(reply);
  });

  channels.requests.send({ body: { user: "web user" } });
  channels.requests.send({ body: { user: "mobile user" } });

  // The mobile app never gets its reply, the web app gets both
}
