// Pattern: Liskov Substitution Principle

console.log("%cFile: solution.js", "color: green");

{
  // The shared contract is only what both shapes can really keep: getArea()
  class Shape {
    getArea() {
      throw new Error("Not implemented");
    }
  }

  class Rectangle extends Shape {
    constructor(width, height) {
      super();
      this.width = width;
      this.height = height;
    }
    getArea() {
      return this.width * this.height;
    }
  }

  class Square extends Shape {
    constructor(side) {
      super();
      this.side = side;
    }
    getArea() {
      return this.side ** 2;
    }
  }

  // Client code works with any Shape and has no special cases
  function describe(shape) {
    return `${shape.constructor.name}: ${shape.getArea()}`;
  }

  console.log(describe(new Rectangle(5, 4))); // Rectangle: 20
  console.log(describe(new Square(4))); // Square: 16
}
