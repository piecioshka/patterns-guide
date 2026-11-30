// Pattern: Module

console.log("%cFile: solution.js", "color: green");

{
  const counter = (function () {
    // Private: not reachable from the outside
    let count = 0;

    function log(action) {
      console.log(`counter: ${action} -> ${count}`);
    }

    // Public API: an object literal
    return {
      increment() {
        count += 1;
        log("increment");
        return count;
      },
      reset() {
        count = 0;
        log("reset");
      },
      getCount() {
        return count;
      },
    };
  })();

  counter.increment();
  counter.increment();

  // A new property on the public object does not touch the private state
  counter.count = "n/a";

  console.log(counter.getCount()); // 2
  console.log(counter.increment()); // 3
}
