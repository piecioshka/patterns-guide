// Pattern: Dependency Injection

console.log("%cFile: problem.js", "color: red");

{
  class SmtpMailer {
    send(address, message) {
      console.log(`SMTP -> ${address}: ${message}`);
    }
  }

  class UserService {
    constructor() {
      // The dependency is created inside, so it is hidden and hardwired
      this.mailer = new SmtpMailer();
    }

    register(address) {
      this.mailer.send(address, "Welcome!");
    }
  }

  const service = new UserService();
  service.register("piotr@example.com");

  // How to send an SMS instead, or test register() without a real mailer?
}
