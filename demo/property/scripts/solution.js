// Pattern: Property

console.log("%cFile: solution.js", "color: green");

{
  class Product {
    #price = 0;

    constructor(name, price) {
      this.name = name;
      this.price = price; // goes through the setter
    }

    get price() {
      return this.#price;
    }

    // The setter guards every write
    set price(value) {
      if (typeof value !== "number" || value < 0) {
        throw new RangeError(`Invalid price: ${value}`);
      }
      this.#price = value;
    }

    // Computed, read-only property: always up to date
    get grossPrice() {
      return this.#price * 1.23;
    }
  }

  const book = new Product("Book", 100);
  console.log(book.grossPrice); // 123

  book.price = 200; // looks like a field, runs the setter
  console.log(book.grossPrice); // 246

  try {
    book.price = -50;
  } catch (error) {
    console.log(error.message); // "Invalid price: -50"
  }

  console.log(book.price); // 200
}
