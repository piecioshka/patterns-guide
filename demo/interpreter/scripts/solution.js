// Pattern: Interpreter

console.log("%cFile: solution.js", "color: green");

{
  // Terminal expression: reads a value from the context
  class VariableExpression {
    constructor(name) {
      this.name = name;
    }
    interpret(context) {
      return context[this.name];
    }
  }

  // Non-terminal expressions: one class per grammar rule
  class AddExpression {
    constructor(left, right) {
      this.left = left;
      this.right = right;
    }
    interpret(context) {
      return this.left.interpret(context) + this.right.interpret(context);
    }
  }

  class MultiplyExpression {
    constructor(left, right) {
      this.left = left;
      this.right = right;
    }
    interpret(context) {
      return this.left.interpret(context) * this.right.interpret(context);
    }
  }

  // A new rule = a new class and one entry here
  const operators = { "+": AddExpression, "*": MultiplyExpression };

  // The parser only builds the tree of expressions
  function parse(input) {
    const stack = [];
    for (const token of input.split(" ")) {
      if (token in operators) {
        const right = stack.pop();
        const left = stack.pop();
        stack.push(new operators[token](left, right));
      } else {
        stack.push(new VariableExpression(token));
      }
    }
    return stack.pop();
  }

  // Parsed once, interpreted many times with different contexts
  const formula = parse("price quantity * shipping +");

  console.log(formula.interpret({ price: 10, quantity: 3, shipping: 5 })); // 35
  console.log(formula.interpret({ price: 2, quantity: 10, shipping: 0 })); // 20
}
