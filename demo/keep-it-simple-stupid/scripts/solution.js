// Pattern: KISS = keep it simple, stupid

console.log("%cFile: solution.js", "color: green");

{
  function sumEvenNumbers(values) {
    return values
      .filter((value) => value % 2 === 0)
      .reduce((total, value) => total + value, 0);
  }

  const sum = sumEvenNumbers([1, 2, 3, 4, 5, 6]);

  console.log({ sum });
}
