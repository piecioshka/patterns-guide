// Pattern: Decorator

console.log("%cFile: solution.js", "color: green");

{
  class Coffee {
    getCost() {
      return 8;
    }
    getDescription() {
      return "coffee";
    }
  }

  // A decorator has the same interface as the object it wraps
  class MilkDecorator {
    constructor(coffee) {
      this.coffee = coffee;
    }
    getCost() {
      return this.coffee.getCost() + 2;
    }
    getDescription() {
      return `${this.coffee.getDescription()} + milk`;
    }
  }

  class SyrupDecorator {
    constructor(coffee) {
      this.coffee = coffee;
    }
    getCost() {
      return this.coffee.getCost() + 3;
    }
    getDescription() {
      return `${this.coffee.getDescription()} + syrup`;
    }
  }

  // Extras are stacked at runtime, in any order and any number
  const withSyrup = new SyrupDecorator(new Coffee());
  const doubleMilk = new MilkDecorator(new MilkDecorator(new Coffee()));

  console.log({ order: withSyrup.getDescription(), cost: withSyrup.getCost() });
  console.log({
    order: doubleMilk.getDescription(),
    cost: doubleMilk.getCost(),
  });
}
