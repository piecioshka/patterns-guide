// Pattern: Revealing Module

console.log("%cFile: solution.js", "color: green");

{
  const priceFormatter = (function () {
    const currency = "PLN";

    // Everything is defined as a private function...
    function round(value) {
      return value.toFixed(2);
    }

    function format(value) {
      return `${round(value)} ${currency}`;
    }

    // ...so functions call each other directly, without "this"
    function formatAll(values) {
      return values.map(format);
    }

    // ...and the last statement reveals what is public
    return { format, formatAll };
  })();

  console.log(priceFormatter.format(10)); // "10.00 PLN"
  console.log(priceFormatter.formatAll([10, 2.5]));

  // Passing the function around is safe
  const { formatAll } = priceFormatter;
  console.log(formatAll([99.999])); // ["100.00 PLN"]

  console.log(priceFormatter.round); // undefined (private)
}
