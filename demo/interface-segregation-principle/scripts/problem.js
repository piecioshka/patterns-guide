// Pattern: Interface Segregation Principle

console.log("%cFile: problem.js", "color: red");

{
  // "Fat" interface: every device must be able to do everything
  class Machine {
    print(doc) {
      throw new Error("Not implemented");
    }
    scan(doc) {
      throw new Error("Not implemented");
    }
    fax(doc) {
      throw new Error("Not implemented");
    }
  }

  class MultiFunctionDevice extends Machine {
    print(doc) {
      console.log(`MultiFunctionDevice#print ${doc}`);
    }
    scan(doc) {
      console.log(`MultiFunctionDevice#scan ${doc}`);
    }
    fax(doc) {
      console.log(`MultiFunctionDevice#fax ${doc}`);
    }
  }

  // A simple printer is forced to carry methods it cannot support
  class SimplePrinter extends Machine {
    print(doc) {
      console.log(`SimplePrinter#print ${doc}`);
    }
  }

  const machines = [new MultiFunctionDevice(), new SimplePrinter()];

  for (const machine of machines) {
    try {
      machine.scan("invoice.pdf");
    } catch (error) {
      // The interface promised scan(), the object did not keep the promise
      console.log(`${machine.constructor.name}#scan failed: ${error.message}`);
    }
  }
}
