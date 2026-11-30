// Pattern: Revealing Module

console.log("%cFile: problem.js", "color: red");

{
  // Classic module: public methods are defined inside the returned literal
  const priceFormatter = (function () {
    const currency = "PLN";

    return {
      format(value) {
        return `${value.toFixed(2)} ${currency}`;
      },
      // A public method has to reach its sibling through "this"
      formatAll(values) {
        return values.map((value) => this.format(value));
      },
    };
  })();

  console.log(priceFormatter.formatAll([10, 2.5])); // works

  // Passing the method around loses "this"
  const { formatAll } = priceFormatter;

  try {
    formatAll([10, 2.5]);
  } catch (error) {
    console.log(error.message); // "this.format is not a function"
  }
}
