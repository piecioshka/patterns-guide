// Pattern: Bridge

console.log("%cFile: problem.js", "color: red");

{
  // Two dimensions (message type x channel) glued together by inheritance
  class EmailAlert {
    send(text) {
      console.log(`[email] ALERT: ${text.toUpperCase()}`);
    }
  }

  class SmsAlert {
    send(text) {
      console.log(`[sms] ALERT: ${text.toUpperCase()}`);
    }
  }

  class EmailReminder {
    send(text) {
      console.log(`[email] Reminder: ${text}`);
    }
  }

  class SmsReminder {
    send(text) {
      console.log(`[sms] Reminder: ${text}`);
    }
  }

  new EmailAlert().send("Server is down");
  new SmsReminder().send("Stand-up at 10:00");

  // 2 types x 2 channels = 4 classes.
  // Adding a push channel and a newsletter type gives 3 x 3 = 9 classes.
}
