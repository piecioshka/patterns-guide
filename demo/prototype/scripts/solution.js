// Pattern: Prototype

console.log("%cFile: solution.js", "color: green");

{
  class Invoice {
    constructor(client, items) {
      this.client = client;
      this.items = items;
      this.createdAt = "2026-01-15";
    }

    // The object knows best how to copy itself
    clone() {
      const items = this.items.map((item) => ({ ...item }));
      const copy = new Invoice(this.client, items);
      copy.createdAt = this.createdAt;
      return copy;
    }
  }

  const january = new Invoice("ACME", [{ name: "Hosting", price: 100 }]);

  const february = january.clone();
  february.items.push({ name: "Domain", price: 50 });

  console.log({ januaryItems: january.items.length }); // 1
  console.log({ februaryItems: february.items.length }); // 2
  console.log({ isInvoice: february instanceof Invoice }); // true

  // JavaScript has prototypes built in: an object can delegate to another one
  const template = { currency: "PLN", vat: 23 };
  const custom = Object.create(template);
  custom.vat = 8;

  console.log({ currency: custom.currency, vat: custom.vat }); // PLN, 8
}
