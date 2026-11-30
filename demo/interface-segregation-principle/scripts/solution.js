// Pattern: Interface Segregation Principle

console.log("%cFile: solution.js", "color: green");

{
  // Small, focused "interfaces" (roles): Printer has print(), Scanner has scan()

  class SimplePrinter {
    print(doc) {
      console.log(`SimplePrinter#print ${doc}`);
    }
  }

  class MultiFunctionDevice {
    print(doc) {
      console.log(`MultiFunctionDevice#print ${doc}`);
    }
    scan(doc) {
      console.log(`MultiFunctionDevice#scan ${doc}`);
    }
  }

  // Each client depends only on the methods it really uses
  function printAll(printers, doc) {
    printers.forEach((printer) => printer.print(doc));
  }

  function scanAll(scanners, doc) {
    scanners.forEach((scanner) => scanner.scan(doc));
  }

  const printer = new SimplePrinter();
  const device = new MultiFunctionDevice();

  printAll([printer, device], "invoice.pdf");
  scanAll([device], "invoice.pdf");

  // SimplePrinter has no scan() at all, so nobody can call it by mistake
}
