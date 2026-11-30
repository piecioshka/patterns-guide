// Pattern: Inversion of Control

console.log("%cFile: problem.js", "color: red");

{
  const library = {
    parse(raw) {
      return JSON.parse(raw);
    },
    log(message) {
      console.log(message);
    },
  };

  // Application code owns the flow: it must remember every step, in order
  function createUser(raw) {
    library.log("createUser: request started");
    const data = library.parse(raw);
    const result = { created: data.name };
    library.log("createUser: request finished");
    return result;
  }

  function deleteUser(raw) {
    // Somebody forgot the logging steps here
    const data = library.parse(raw);
    return { deleted: data.name };
  }

  console.log(createUser('{"name":"Piotr"}'));
  console.log(deleteUser('{"name":"Piotr"}'));
}
