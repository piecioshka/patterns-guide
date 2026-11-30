// Pattern: Chain of Responsibility

console.log("%cFile: solution.js", "color: green");

{
  class Handler {
    setNext(handler) {
      this.next = handler;
      return handler;
    }
    handle(request) {
      // Pass the request along, the end of the chain means success.
      return this.next ? this.next.handle(request) : "200 OK";
    }
  }

  class AuthHandler extends Handler {
    handle(request) {
      if (!request.user) {
        return "401 Unauthorized";
      }
      return super.handle(request);
    }
  }

  class RoleHandler extends Handler {
    handle(request) {
      if (request.user.role !== "admin") {
        return "403 Forbidden";
      }
      return super.handle(request);
    }
  }

  class BodyHandler extends Handler {
    handle(request) {
      if (!request.body) {
        return "400 Bad Request";
      }
      return super.handle(request);
    }
  }

  // The order of checks is configuration, not code.
  const chain = new AuthHandler();
  chain.setNext(new RoleHandler()).setNext(new BodyHandler());

  console.log(chain.handle({})); // '401 Unauthorized'
  console.log(chain.handle({ user: { role: "guest" } })); // '403 Forbidden'
  console.log(chain.handle({ user: { role: "admin" } })); // '400 Bad Request'
  console.log(chain.handle({ user: { role: "admin" }, body: "Hello" })); // '200 OK'
}
