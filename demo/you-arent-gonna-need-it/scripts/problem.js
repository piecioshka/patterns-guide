// Pattern: YAGNI = You aren't gonna need it

console.log("%cFile: problem.js", "color: red");

{
  // The requirement: export users as JSON. Everything else is "for later".
  function exportUsers(users, options = {}) {
    const format = options.format || "json";
    const delimiter = options.delimiter || ",";
    const fields = options.fields || Object.keys(users[0]);

    switch (format) {
      case "json":
        return JSON.stringify(users);
      case "csv":
        return users
          .map((user) => fields.map((field) => user[field]).join(delimiter))
          .join("\n");
      case "xml":
        // Never used, never tested: values are not escaped
        return users
          .map((user) => `<user><name>${user.name}</name></user>`)
          .join("");
      case "yaml":
        throw new Error("Not implemented yet");
      default:
        throw new Error(`Unknown format: ${format}`);
    }
  }

  const users = [{ name: "Piotr" }, { name: "Tom & Jerry" }];

  // The only call in the whole application
  console.log(exportUsers(users));

  // Code nobody asked for still has to be read, tested and maintained
  console.log(exportUsers(users, { format: "xml" }));
}
