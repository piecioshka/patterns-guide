// Pattern: Mediator

console.log("%cFile: problem.js", "color: red");

{
  function Person(name) {
    this.name = name;
  }

  Person.prototype.feed = function () {
    console.log(this.name + " is feeding the animal");
  };

  function Animal(name, people) {
    this.name = name;
    this.people = people; // the animal has to know every person
  }

  Animal.prototype.hungry = function () {
    this.people.forEach((person) => person.feed());
  };

  const john = new Person("john");
  const mike = new Person("mike");
  const cat = new Animal("cat", [john, mike]);

  cat.hungry();

  // Every new participant = new references in all the others.
}
