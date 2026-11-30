// Pattern: YAGNI = You aren't gonna need it

console.log("%cFile: solution.js", "color: green");

{
  // Exactly what is needed today, nothing more
  function exportUsers(users) {
    return JSON.stringify(users);
  }

  const users = [{ name: "Piotr" }, { name: "Tom & Jerry" }];

  console.log(exportUsers(users));

  // CSV or XML? Add it on the day somebody actually asks for it.
}
