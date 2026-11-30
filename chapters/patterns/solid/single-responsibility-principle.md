# Single Responsibility Principle

> PL: Zasada minimalnej odpowiedzialności

## Preview 🎉

- <a href="./demo/single-responsibility-principle/">demo/single-responsibility-principle</a>

> _„A class should have only one reason to change."_ - Robert C. Martin

## Description

Litera **S** w [SOLID](https://en.wikipedia.org/wiki/SOLID), po polsku też
„zasada jednej odpowiedzialności". Moduł (klasa, funkcja, plik) powinien mieć
**jeden powód do zmiany**, czyli odpowiadać przed jedną grupą ludzi albo jednym
obszarem wymagań.

Nie chodzi o to, żeby klasa „robiła jedną rzecz", tylko o to, _kto_ może
zażądać jej zmiany. Jeśli ten sam kod liczy sumę zamówień (księgowość), układa
tekst raportu (marketing) i decyduje, gdzie go wypisać (utrzymanie), to trzy
różne prośby trafiają w jedno miejsce i każda może zepsuć pozostałe.

- Rozdzielenie definicji oraz uruchomienia - plik, który coś _definiuje_
  (klasę, funkcję), nie powinien tego od razu _uruchamiać_. Uruchomienie
  i składanie części w całość to osobna odpowiedzialność (np. `main()`).
- Use Cases (kiedy stosować)
  - Klasa zmienia się z kilku niezwiązanych powodów i w nazwie pojawia się
    „And", „Manager" albo „Utils".
  - Żeby przetestować regułę biznesową, trzeba stawiać bazę, sieć albo DOM.
  - Zmiana formatu wyjścia wymusza ponowne testy obliczeń.
- Pros
  - Mniejsze, czytelne moduły o jasnych nazwach.
  - Łatwe testy: logika bez efektów ubocznych.
  - Zmiana w jednym obszarze nie psuje pozostałych; mniej konfliktów w gicie.
- Cons
  - Więcej plików i klas; przesada kończy się rozdrobnieniem, w którym trudno
    prześledzić przepływ.
  - Granice odpowiedzialności bywają nieoczywiste i wychodzą dopiero w praktyce
    ([YAGNI](chapters/patterns/misc/you-arent-gonna-need-it.md)).

## Diagram

```mermaid
flowchart LR
    main["main()"] --> calc["calculateTotal()"]
    main --> format["formatReport()"]
    main --> printer["ConsolePrinter"]
    calc -.- r1["powód zmiany: reguły biznesowe"]
    format -.- r2["powód zmiany: wygląd raportu"]
    printer -.- r3["powód zmiany: miejsce wyjścia"]
```

## Example

### Problem - jedna klasa, trzy powody do zmiany

```js
// One class, three reasons to change: calculation, format, output
class Report {
  constructor(orders) {
    this.orders = orders;
  }

  print() {
    // 1. business rule (changes when accounting asks)
    let total = 0;
    for (const order of this.orders) {
      total += order.price * order.quantity;
    }

    // 2. presentation (changes when marketing asks)
    const text = `Orders: ${this.orders.length}, total: ${total} PLN`;

    // 3. output (changes when operations ask)
    console.log(text);
  }
}

// Definition and execution are mixed too: the class is created and run in place
new Report([
  { price: 10, quantity: 2 },
  { price: 5, quantity: 4 },
]).print();

// How to get the total alone? How to render HTML? How to test without console?
```

### Solution - każda część ma jeden powód do zmiany

```js
// Definitions: each piece has exactly one reason to change

// 1. business rule
function calculateTotal(orders) {
  return orders.reduce(
    (total, order) => total + order.price * order.quantity,
    0,
  );
}

// 2. presentation
function formatReport(count, total) {
  return `Orders: ${count}, total: ${total} PLN`;
}

// 3. output
class ConsolePrinter {
  print(text) {
    console.log(text);
  }
}

// Execution: the only place that knows how the pieces fit together
function main() {
  const orders = [
    { price: 10, quantity: 2 },
    { price: 5, quantity: 4 },
  ];

  const total = calculateTotal(orders);
  const text = formatReport(orders.length, total);
  new ConsolePrinter().print(text);
}

main();
```

## Resources

- <https://blog.cleancoder.com/uncle-bob/2014/05/08/SingleReponsibilityPrinciple.html>
- <https://en.wikipedia.org/wiki/Single-responsibility_principle>
- PL: <https://pl.wikipedia.org/wiki/Zasada_jednej_odpowiedzialno%C5%9Bci>
- PL: <https://karolbocian.pl/blog/2020/02/03/s-jak-single-responsibility-principle-czyli-zasada-jednej-odpowiedzialnosci/>
