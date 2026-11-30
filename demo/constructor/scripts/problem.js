// Pattern: Constructor

console.log("%cFile: problem.js", "color: red");

{
  // Every object is assembled by hand, so nothing guards its shape
  const piotr = {
    name: "Piotr",
    role: "admin",
    describe() {
      return `${this.name} (${this.role})`;
    },
  };

  const anna = {
    name: "Anna",
    rol: "editor", // typo: nobody notices
    describe() {
      return `${this.name} (${this.role})`;
    },
  };

  console.log(piotr.describe()); // "Piotr (admin)"
  console.log(anna.describe()); // "Anna (undefined)"

  // Each object carries its own copy of the same method
  console.log(piotr.describe === anna.describe); // false
}
