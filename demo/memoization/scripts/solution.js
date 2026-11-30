// Pattern: Memoization

console.log("%cFile: solution.js", "color: green");

{
  // Wraps a pure function and remembers the results per argument
  function memoize(fn) {
    const cache = new Map();

    return function (arg) {
      if (cache.has(arg)) {
        return cache.get(arg);
      }
      const result = fn(arg);
      cache.set(arg, result);
      return result;
    };
  }

  let calls = 0;

  const fibonacci = memoize(function (n) {
    calls += 1;
    if (n < 2) {
      return n;
    }
    // Recursive calls go through the memoized version
    return fibonacci(n - 1) + fibonacci(n - 2);
  });

  console.log(fibonacci(25)); // 75025
  console.log({ calls }); // { calls: 26 }

  // The same question asked again is answered from the cache
  calls = 0;
  console.log(fibonacci(25)); // 75025
  console.log({ calls }); // { calls: 0 }
}
