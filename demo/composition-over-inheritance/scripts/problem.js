// Pattern: Composition over inheritance

console.log("%cFile: problem.js", "color: red");

{
  class Animal {
    constructor(name) {
      this.name = name;
    }
    eat() {
      return `${this.name} eats`;
    }
  }

  class Bird extends Animal {
    fly() {
      return `${this.name} flies`;
    }
  }

  class Fish extends Animal {
    swim() {
      return `${this.name} swims`;
    }
  }

  // A duck flies AND swims, but a class has only one parent
  class Duck extends Bird {
    swim() {
      return `${this.name} swims`; // copied from Fish
    }
  }

  // A penguin is a bird, so it inherits fly() it must not have
  class Penguin extends Bird {
    fly() {
      throw new Error(`${this.name} cannot fly`);
    }
  }

  console.log(new Duck("Duck").swim());

  try {
    new Penguin("Penguin").fly();
  } catch (error) {
    console.log(error.message); // "Penguin cannot fly"
  }
}
