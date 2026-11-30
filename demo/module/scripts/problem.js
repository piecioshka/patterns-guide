// Pattern: Module

console.log("%cFile: problem.js", "color: red");

{
  // counter.js: state and helpers live in the shared scope
  let count = 0;

  function increment() {
    count += 1;
    return count;
  }

  increment();
  increment();
  console.log({ count }); // { count: 2 }

  // analytics.js: another script reuses the same name...
  count = "n/a";

  // ...and silently breaks the counter
  console.log(increment()); // "n/a1"
}
