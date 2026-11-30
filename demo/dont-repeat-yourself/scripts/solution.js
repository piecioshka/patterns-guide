// Pattern: DRY = Don't Repeat Yourself

console.log("%cFile: solution.js", "color: green");

{
  // Single source of truth for the tax rate and the calculation
  const TAX_RATE = 0.23;

  function getTotal(items) {
    const net = items.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0,
    );
    const gross = net * (1 + TAX_RATE);
    return gross.toFixed(2) + " PLN";
  }

  const items = [{ price: 100, quantity: 2 }];

  console.log({
    cart: getTotal(items),
    invoice: getTotal(items),
    email: getTotal(items),
  });
}
