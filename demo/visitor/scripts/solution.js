// Pattern: Visitor

console.log("%cFile: solution.js", "color: green");

{
  // Elements: the only thing they know is how to accept a visitor.
  class Circle {
    constructor(radius) {
      this.radius = radius;
    }
    accept(visitor) {
      return visitor.visitCircle(this);
    }
  }

  class Rectangle {
    constructor(width, height) {
      this.width = width;
      this.height = height;
    }
    accept(visitor) {
      return visitor.visitRectangle(this);
    }
  }

  // Visitors: one class per operation, one method per element type.
  class AreaVisitor {
    visitCircle(circle) {
      return Math.PI * circle.radius ** 2;
    }
    visitRectangle(rectangle) {
      return rectangle.width * rectangle.height;
    }
  }

  class DescriptionVisitor {
    visitCircle(circle) {
      return `Circle with radius ${circle.radius}`;
    }
    visitRectangle(rectangle) {
      return `Rectangle ${rectangle.width}x${rectangle.height}`;
    }
  }

  // A new operation = a new visitor, the shape classes stay untouched.
  class PerimeterVisitor {
    visitCircle(circle) {
      return 2 * Math.PI * circle.radius;
    }
    visitRectangle(rectangle) {
      return 2 * (rectangle.width + rectangle.height);
    }
  }

  const shapes = [new Circle(1), new Rectangle(2, 3)];
  const visitors = [
    new DescriptionVisitor(),
    new AreaVisitor(),
    new PerimeterVisitor(),
  ];

  shapes.forEach((shape) => {
    const [description, area, perimeter] = visitors.map((visitor) =>
      shape.accept(visitor),
    );
    console.log(description, area.toFixed(2), perimeter.toFixed(2));
  });
}
