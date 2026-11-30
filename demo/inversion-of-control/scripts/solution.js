// Pattern: Inversion of Control

console.log("%cFile: solution.js", "color: green");

{
  // The framework owns the flow and calls our code at the right moment
  class Framework {
    constructor() {
      this.handlers = {};
    }

    on(action, handler) {
      this.handlers[action] = handler;
    }

    dispatch(action, raw) {
      console.log(`${action}: request started`);
      const result = this.handlers[action](JSON.parse(raw));
      console.log(`${action}: request finished`);
      return result;
    }
  }

  const app = new Framework();

  // Application code only says WHAT to do, not WHEN
  app.on("createUser", (data) => ({ created: data.name }));
  app.on("deleteUser", (data) => ({ deleted: data.name }));

  console.log(app.dispatch("createUser", '{"name":"Piotr"}'));
  console.log(app.dispatch("deleteUser", '{"name":"Piotr"}'));
}
