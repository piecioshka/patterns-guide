// Pattern: DRY = Don't Repeat Yourself

console.log("%cFile: problem.js", "color: red");

{
  function getCartTotal(items) {
    let total = 0;
    for (const item of items) {
      total += item.price * item.quantity * 1.23;
    }
    return total.toFixed(2) + " PLN";
  }

  function getInvoiceTotal(items) {
    let total = 0;
    for (const item of items) {
      total += item.price * item.quantity * 1.23;
    }
    return total.toFixed(2) + " PLN";
  }

  function getEmailTotal(items) {
    let total = 0;
    for (const item of items) {
      // The tax rate changed, but this copy was missed
      total += item.price * item.quantity * 1.22;
    }
    return total.toFixed(2) + " PLN";
  }

  const items = [{ price: 100, quantity: 2 }];

  console.log({
    cart: getCartTotal(items),
    invoice: getInvoiceTotal(items),
    email: getEmailTotal(items),
  });
}
