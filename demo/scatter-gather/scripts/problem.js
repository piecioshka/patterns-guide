// Pattern: Scatter-Gather

console.log("%cFile: problem.js", "color: red");

{
  const vendorA = { quote: () => ({ vendor: "A", price: 120 }) };
  const vendorB = { quote: () => ({ vendor: "B", price: 95 }) };
  const vendorC = { quote: () => ({ vendor: "C", price: 80 }) };

  // The requester knows every vendor and asks them one by one
  const quotes = [];
  quotes.push(vendorA.quote("laptop"));
  quotes.push(vendorB.quote("laptop"));
  // vendorC joined last week, but nobody added it here

  // The requester also has to combine the answers by hand
  let best = quotes[0];
  quotes.forEach((quote) => {
    if (quote.price < best.price) {
      best = quote;
    }
  });

  console.log("Best quote:", best); // B for 95, although C offers 80
}
