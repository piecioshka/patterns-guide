// Pattern: Decorator

console.log("%cFile: problem.js", "color: red");

{
  class Coffee {
    getCost() {
      return 8;
    }
    getDescription() {
      return "coffee";
    }
  }

  // Every combination of extras needs its own subclass
  class CoffeeWithMilk extends Coffee {
    getCost() {
      return super.getCost() + 2;
    }
    getDescription() {
      return `${super.getDescription()} + milk`;
    }
  }

  class CoffeeWithMilkAndSyrup extends CoffeeWithMilk {
    getCost() {
      return super.getCost() + 3;
    }
    getDescription() {
      return `${super.getDescription()} + syrup`;
    }
  }

  const coffee = new CoffeeWithMilkAndSyrup();
  console.log({ order: coffee.getDescription(), cost: coffee.getCost() });

  // Syrup without milk? Double milk? Another subclass each time...
}
