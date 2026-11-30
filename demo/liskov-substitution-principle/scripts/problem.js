// Pattern: Liskov Substitution Principle

console.log("%cFile: problem.js", "color: red");

{
  class Rectangle {
    setWidth(width) {
      this.width = width;
    }
    setHeight(height) {
      this.height = height;
    }
    getArea() {
      return this.width * this.height;
    }
  }

  // "A square is a rectangle", so inheritance looks natural...
  class Square extends Rectangle {
    setWidth(width) {
      this.width = width;
      this.height = width;
    }
    setHeight(height) {
      this.width = height;
      this.height = height;
    }
  }

  // Client code written (and tested) for the base class
  function resize(rectangle) {
    rectangle.setWidth(5);
    rectangle.setHeight(4);
    return rectangle.getArea(); // every rectangle: 5 * 4 = 20
  }

  console.log({ rectangle: resize(new Rectangle()) }); // 20
  console.log({ square: resize(new Square()) }); // 16, the subclass broke the client
}
