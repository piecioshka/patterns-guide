// Pattern: Prototype

console.log("%cFile: problem.js", "color: red");

{
  class Invoice {
    constructor(client, items) {
      this.client = client;
      this.items = items;
      this.createdAt = "2026-01-15";
    }
  }

  const january = new Invoice("ACME", [{ name: "Hosting", price: 100 }]);

  // Attempt 1: assignment copies only the reference
  const february = january;
  february.items.push({ name: "Domain", price: 50 });
  console.log({ januaryItems: january.items.length }); // 2, the original is broken

  // Attempt 2: the client copies field by field and must know all of them
  const march = new Invoice(january.client, january.items);
  console.log({ sameItems: march.items === january.items }); // true, still shared
  console.log({ createdAt: march.createdAt }); // what if the date was changed?

  // How to copy an object without knowing its internals?
}
