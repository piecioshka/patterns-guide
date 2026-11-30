// Pattern: Dependency Injection

console.log("%cFile: solution.js", "color: green");

{
  class SmtpMailer {
    send(address, message) {
      console.log(`SMTP -> ${address}: ${message}`);
    }
  }

  class FakeMailer {
    constructor() {
      this.sent = [];
    }

    send(address, message) {
      this.sent.push({ address, message });
    }
  }

  class UserService {
    // The dependency comes from the outside (constructor injection)
    constructor(mailer) {
      this.mailer = mailer;
    }

    register(address) {
      this.mailer.send(address, "Welcome!");
    }
  }

  // Production: the real mailer
  const service = new UserService(new SmtpMailer());
  service.register("piotr@example.com");

  // Test: a fake mailer, nothing leaves the process
  const mailer = new FakeMailer();
  const tested = new UserService(mailer);
  tested.register("test@example.com");
  console.log({ sent: mailer.sent });
}
