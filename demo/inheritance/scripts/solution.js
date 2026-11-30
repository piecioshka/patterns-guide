// Pattern: Inheritance

console.log("%cFile: solution.js", "color: green");

{
  // Base class: what all animals have in common
  class Animal {
    constructor(name) {
      this.name = name;
    }
    eat() {
      return `${this.name} is eating`;
    }
    speak() {
      return `${this.name} makes a sound`;
    }
  }

  // Subclasses describe only what is different
  class Dog extends Animal {
    speak() {
      return `${this.name} says: Woof!`;
    }
  }

  class Cat extends Animal {
    constructor(name, lives = 9) {
      super(name); // reuse the parent constructor
      this.lives = lives;
    }
    speak() {
      return `${super.speak()}... Meow!`;
    }
  }

  const animals = [new Dog("Rex"), new Cat("Tom"), new Animal("Generic")];

  animals.forEach((animal) => {
    console.log(animal.eat()); // inherited
    console.log(animal.speak()); // overridden (polymorphism)
  });

  console.log(animals[0] instanceof Animal); // true
}
