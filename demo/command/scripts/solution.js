// Pattern: Command

console.log("%cFile: solution.js", "color: green");

{
  // Receiver: knows how to do the actual work.
  class Calculator {
    constructor() {
      this.value = 0;
    }
  }

  // Commands: each operation is an object with execute() and undo().
  class AddCommand {
    constructor(calculator, amount) {
      this.calculator = calculator;
      this.amount = amount;
    }
    execute() {
      this.calculator.value += this.amount;
    }
    undo() {
      this.calculator.value -= this.amount;
    }
  }

  class MultiplyCommand {
    constructor(calculator, factor) {
      this.calculator = calculator;
      this.factor = factor;
    }
    execute() {
      // Remember the state, because dividing back breaks for 0 and fractions
      this.previous = this.calculator.value;
      this.calculator.value *= this.factor;
    }
    undo() {
      this.calculator.value = this.previous;
    }
  }

  // Invoker: runs commands and remembers them.
  class CommandHistory {
    constructor() {
      this.commands = [];
    }
    run(command) {
      command.execute();
      this.commands.push(command);
    }
    undo() {
      const command = this.commands.pop();
      if (command) {
        command.undo();
      }
    }
  }

  const calculator = new Calculator();
  const history = new CommandHistory();

  history.run(new AddCommand(calculator, 5));
  history.run(new MultiplyCommand(calculator, 3));
  console.log(calculator.value); // 15

  history.undo();
  console.log(calculator.value); // 5

  history.undo();
  console.log(calculator.value); // 0
}
