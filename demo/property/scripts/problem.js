// Pattern: Property

console.log("%cFile: problem.js", "color: red");

{
  class Product {
    constructor(name, price) {
      this.name = name;
      // A plain public field: anyone can write anything
      this.price = price;
      // A derived value stored separately goes out of date
      this.grossPrice = price * 1.23;
    }
  }

  const book = new Product("Book", 100);
  console.log(book.grossPrice); // 123

  book.price = 200;
  console.log(book.grossPrice); // 123 (stale)

  book.price = -50; // invalid, but accepted
  book.price = "free"; // wrong type, also accepted
  console.log(book.price * 2); // NaN
}
