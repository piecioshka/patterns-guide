// Pattern: Visitor

console.log("%cFile: problem.js", "color: red");

{
  class Circle {
    constructor(radius) {
      this.radius = radius;
    }
    area() {
      return Math.PI * this.radius ** 2;
    }
    describe() {
      return `Circle with radius ${this.radius}`;
    }
  }

  class Rectangle {
    constructor(width, height) {
      this.width = width;
      this.height = height;
    }
    area() {
      return this.width * this.height;
    }
    describe() {
      return `Rectangle ${this.width}x${this.height}`;
    }
  }

  const shapes = [new Circle(1), new Rectangle(2, 3)];

  shapes.forEach((shape) => {
    console.log(shape.describe(), shape.area().toFixed(2));
  });

  // Every new operation (perimeter, export to SVG, ...) = edit EVERY shape class.
  // The shapes collect code that has nothing to do with geometry.
}
