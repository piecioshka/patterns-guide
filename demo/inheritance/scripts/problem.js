// Pattern: Inheritance

console.log("%cFile: problem.js", "color: red");

{
  class Dog {
    constructor(name) {
      this.name = name;
    }
    eat() {
      return `${this.name} is eating`;
    }
    speak() {
      return `${this.name} says: Woof!`;
    }
  }

  // The same constructor and eat() copied once again
  class Cat {
    constructor(name) {
      this.name = name;
    }
    eat() {
      return `${this.name} is eating`;
    }
    speak() {
      return `${this.name} says: Meow!`;
    }
  }

  console.log(new Dog("Rex").eat());
  console.log(new Cat("Tom").eat());

  // Every change of eat() has to be repeated in each class
}
