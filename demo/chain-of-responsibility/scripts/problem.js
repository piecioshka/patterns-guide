// Pattern: Chain of Responsibility

console.log("%cFile: problem.js", "color: red");

{
  function handleRequest(request) {
    if (!request.user) {
      return "401 Unauthorized";
    }
    if (request.user.role !== "admin") {
      return "403 Forbidden";
    }
    if (!request.body) {
      return "400 Bad Request";
    }
    return "200 OK";
  }

  console.log(handleRequest({}));
  console.log(handleRequest({ user: { role: "guest" } }));
  console.log(handleRequest({ user: { role: "admin" } }));
  console.log(handleRequest({ user: { role: "admin" }, body: "Hello" }));

  // Every new check (rate limit, CSRF token, ...) means editing this function.
  // How to add, remove or reorder checks without touching the others?
}
