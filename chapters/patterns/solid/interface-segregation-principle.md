# Interface Segregation Principle

> PL: Zasada segregacji interfejsów

## Preview 🎉

- <a href="./demo/interface-segregation-principle/">demo/interface-segregation-principle</a>

> _„Clients should not be forced to depend upon interfaces that they do not
> use."_ - Robert C. Martin

## Description

Litera **I** w [SOLID](https://en.wikipedia.org/wiki/SOLID). Klient nie powinien
zależeć od metod, których nie używa. Zamiast jednego „grubego" interfejsu, który
obiecuje wszystko, lepiej mieć kilka małych, z których każdy opisuje jedną rolę
(drukowanie, skanowanie, faksowanie).

Gruby interfejs zmusza klasy do implementowania metod, których nie potrafią
obsłużyć. Kończy się to pustymi metodami albo `throw new Error("Not
implemented")`, a błąd wychodzi dopiero w trakcie działania. JavaScript nie ma
słowa kluczowego `interface`, ale zasada dotyczy go tak samo: interfejsem jest
zestaw metod, których funkcja oczekuje od przekazanego obiektu (duck typing),
klasa bazowa albo typ w TypeScripcie.

- Use Cases (kiedy stosować)
  - Klasy implementują metody „na pusto" albo rzucają „Not implemented".
  - Funkcja przyjmuje duży obiekt, a korzysta z jednej czy dwóch jego metod.
  - Zmiana w interfejsie wymusza poprawki w klasach, których ta zmiana nie
    dotyczy.
- Pros
  - Klasy implementują tylko to, co naprawdę potrafią.
  - Mniejsze sprzężenie: klient zna wyłącznie potrzebne mu metody.
  - Łatwiejsze atrapy w testach (mniej metod do podstawienia).
  - Pomaga zachować
    [Liskov Substitution Principle](chapters/patterns/solid/liskov-substitution-principle.md):
    nie ma metod, których podtyp nie umie spełnić.
- Cons
  - Więcej małych interfejsów do nazwania i utrzymania.
  - Zbyt drobny podział (interfejs na każdą metodę) zaciemnia projekt.

## Diagram

```mermaid
classDiagram
    class Printer {
        <<interface>>
        +print(doc)
    }
    class Scanner {
        <<interface>>
        +scan(doc)
    }
    class Fax {
        <<interface>>
        +fax(doc)
    }
    class SimplePrinter {
        +print(doc)
    }
    class MultiFunctionDevice {
        +print(doc)
        +scan(doc)
        +fax(doc)
    }
    Printer <|.. SimplePrinter
    Printer <|.. MultiFunctionDevice
    Scanner <|.. MultiFunctionDevice
    Fax <|.. MultiFunctionDevice
```

## Example

### Problem - gruby interfejs wymusza metody, których klasa nie obsługuje

```js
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
```

### Solution - małe role, klient zależy tylko od tego, czego używa

```js
// Small, focused "interfaces" (roles):
// Printer has print(), Scanner has scan(), Fax has fax()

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
  fax(doc) {
    console.log(`MultiFunctionDevice#fax ${doc}`);
  }
}

// Each client depends only on the methods it really uses
function printAll(printers, doc) {
  printers.forEach((printer) => printer.print(doc));
}

function scanAll(scanners, doc) {
  scanners.forEach((scanner) => scanner.scan(doc));
}

function faxAll(faxes, doc) {
  faxes.forEach((fax) => fax.fax(doc));
}

const printer = new SimplePrinter();
const device = new MultiFunctionDevice();

printAll([printer, device], "invoice.pdf");
scanAll([device], "invoice.pdf");
faxAll([device], "invoice.pdf");

// SimplePrinter has no scan() at all, so nobody can call it by mistake
```

## Resources

- <https://en.wikipedia.org/wiki/Interface_segregation_principle>
- <https://martinfowler.com/bliki/RoleInterface.html>
