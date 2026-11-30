// Pattern: Bridge

console.log("%cFile: solution.js", "color: green");

{
  // Implementation hierarchy: how to deliver
  class EmailChannel {
    deliver(text) {
      console.log(`[email] ${text}`);
    }
  }

  class SmsChannel {
    deliver(text) {
      console.log(`[sms] ${text}`);
    }
  }

  // Abstraction hierarchy: what to send. The channel reference is the bridge
  class Notification {
    constructor(channel) {
      this.channel = channel;
    }
  }

  class Alert extends Notification {
    send(text) {
      this.channel.deliver(`ALERT: ${text.toUpperCase()}`);
    }
  }

  class Reminder extends Notification {
    send(text) {
      this.channel.deliver(`Reminder: ${text}`);
    }
  }

  new Alert(new EmailChannel()).send("Server is down");
  new Reminder(new SmsChannel()).send("Stand-up at 10:00");

  // A new channel is one new class and it works with every notification type
  class PushChannel {
    deliver(text) {
      console.log(`[push] ${text}`);
    }
  }

  new Alert(new PushChannel()).send("Disk is full");
}
