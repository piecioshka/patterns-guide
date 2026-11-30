// Pattern: Interpreter

console.log("%cFile: problem.js", "color: red");

{
  // Tiny language (postfix notation): "price quantity * shipping +"
  function evaluate(input, variables) {
    const stack = [];

    for (const token of input.split(" ")) {
      // Parsing and the meaning of every rule are tangled together
      if (token === "+") {
        const right = stack.pop();
        const left = stack.pop();
        stack.push(left + right);
      } else if (token === "*") {
        const right = stack.pop();
        const left = stack.pop();
        stack.push(left * right);
      } else {
        stack.push(variables[token]);
      }
      // A new rule (e.g. "-") = one more branch in this function
    }

    return stack.pop();
  }

  const formula = "price quantity * shipping +";

  // The text is parsed from scratch on every call
  console.log(evaluate(formula, { price: 10, quantity: 3, shipping: 5 })); // 35
  console.log(evaluate(formula, { price: 2, quantity: 10, shipping: 0 })); // 20
}
