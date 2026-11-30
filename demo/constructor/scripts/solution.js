// Pattern: Constructor

console.log("%cFile: solution.js", "color: green");

{
  class User {
    // One place that knows how to build a valid user
    constructor(name, role = "guest") {
      if (typeof name !== "string" || name === "") {
        throw new TypeError("User: name is required");
      }
      this.name = name;
      this.role = role;
    }

    // Shared by all instances through the prototype
    describe() {
      return `${this.name} (${this.role})`;
    }
  }

  const piotr = new User("Piotr", "admin");
  const anna = new User("Anna", "editor");
  const guest = new User("Jan");

  console.log(piotr.describe()); // "Piotr (admin)"
  console.log(anna.describe()); // "Anna (editor)"
  console.log(guest.describe()); // "Jan (guest)"

  console.log(piotr.describe === anna.describe); // true
  console.log(anna instanceof User); // true
}
