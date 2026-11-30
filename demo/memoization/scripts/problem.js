// Pattern: Memoization

console.log("%cFile: problem.js", "color: red");

{
  let calls = 0;

  // Pure but expensive: the same subproblems are solved again and again
  function fibonacci(n) {
    calls += 1;
    if (n < 2) {
      return n;
    }
    return fibonacci(n - 1) + fibonacci(n - 2);
  }

  console.log(fibonacci(25)); // 75025
  console.log({ calls }); // { calls: 242785 }

  // The same question asked again costs exactly the same
  calls = 0;
  console.log(fibonacci(25)); // 75025
  console.log({ calls }); // { calls: 242785 }
}
