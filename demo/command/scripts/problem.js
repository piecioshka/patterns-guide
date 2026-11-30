// Pattern: Command

console.log("%cFile: problem.js", "color: red");

{
  class Calculator {
    constructor() {
      this.value = 0;
    }
    add(amount) {
      this.value += amount;
    }
    multiply(factor) {
      this.value *= factor;
    }
  }

  const calculator = new Calculator();
  calculator.add(5);
  calculator.multiply(3);
  console.log(calculator.value); // 15

  // How to undo the last operation?
  // The calls are gone, nobody remembers what was executed and in what order.
}
