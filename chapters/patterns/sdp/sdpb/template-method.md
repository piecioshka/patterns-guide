# Software Design Patterns / Behavioral / Template Method

> PL: Metoda Szablonowa

## Preview 🎉

- <a href="./demo/template-method/">demo/template-method</a>

## Description

**Metoda szablonowa** to wzorzec behawioralny, w którym klasa bazowa
definiuje szkielet algorytmu, czyli stałą kolejność kroków, a klasy pochodne
dostarczają treść wybranych kroków. Struktura algorytmu pozostaje nietknięta,
zmieniają się tylko jego fragmenty.

Wzorzec przydaje się, gdy kilka klas robi prawie to samo i różni się
jednym czy dwoma krokami. Wspólną część przenosisz do klasy bazowej, a różnice
zostają w nadpisywanych metodach. Część kroków może mieć domyślną
implementację (tzw. hooki), a część musi zostać nadpisana.

- Use Cases (kiedy stosować)
  - Kilka klas zawiera ten sam algorytm z drobnymi różnicami (eksport do
    różnych formatów, import z różnych źródeł).
  - Chcesz pozwolić rozszerzać wybrane kroki, ale nie całą procedurę.
  - Cykl życia w frameworkach: framework woła Twoje metody w ustalonej
    kolejności.
- Pros
  - Usuwa duplikację: wspólny kod jest w jednym miejscu.
  - Kolejność kroków jest chroniona przed przypadkową zmianą.
  - Klasa pochodna nadpisuje tylko to, co ją wyróżnia.
- Cons
  - Opiera się na dziedziczeniu, więc klasy pochodne są mocno związane
    z bazową.
  - Łatwo naruszyć
    [Liskov Substitution Principle](chapters/patterns/solid/liskov-substitution-principle.md),
    nadpisując krok w sposób, którego szkielet nie przewidział.
  - Im więcej kroków do nadpisania, tym trudniej utrzymać szablon.

### Template Method vs Strategy

- **Template Method** wymienia fragmenty algorytmu przez dziedziczenie, na
  poziomie klasy.
- [Strategy](chapters/patterns/sdp/sdpb/strategy.md) wymienia cały algorytm
  przez kompozycję, w czasie działania programu.

## Diagram

```mermaid
classDiagram
    class Report {
        +generate(rows)
        +sort(rows)
        +format(rows)
        +print(count, body)
    }
    class CsvReport {
        +format(rows)
    }
    class JsonReport {
        +format(rows)
    }
    Report <|-- CsvReport
    Report <|-- JsonReport
```

`generate()` to metoda szablonowa: woła po kolei `sort()`, `format()`
i `print()`. Klasy pochodne nadpisują wyłącznie `format()`.

## Example

### Problem - ten sam algorytm skopiowany do każdej klasy

```js
class CsvReport {
  generate(rows) {
    const sorted = [...rows].sort((a, b) => b.total - a.total);
    const body = sorted.map((row) => `${row.name};${row.total}`).join("\n");
    console.log(`Report (${sorted.length} rows)`);
    console.log(body);
  }
}

class JsonReport {
  generate(rows) {
    const sorted = [...rows].sort((a, b) => b.total - a.total);
    const body = JSON.stringify(sorted);
    console.log(`Report (${sorted.length} rows)`);
    console.log(body);
  }
}

const rows = [
  { name: "keyboard", total: 120 },
  { name: "monitor", total: 900 },
];

new CsvReport().generate(rows);
new JsonReport().generate(rows);

// Sorting and printing are copy-pasted, only the formatting differs.
// A fix in the sorting has to be repeated in every report.
```

### Solution - szkielet w klasie bazowej, różnice w klasach pochodnych

```js
class Report {
  // Template method: the fixed skeleton of the algorithm.
  generate(rows) {
    const sorted = this.sort(rows);
    const body = this.format(sorted);
    this.print(sorted.length, body);
  }
  sort(rows) {
    return [...rows].sort((a, b) => b.total - a.total);
  }
  // The only step that subclasses have to provide.
  format() {
    throw new Error("Report#format must be implemented");
  }
  print(count, body) {
    console.log(`Report (${count} rows)`);
    console.log(body);
  }
}

class CsvReport extends Report {
  format(rows) {
    return rows.map((row) => `${row.name};${row.total}`).join("\n");
  }
}

class JsonReport extends Report {
  format(rows) {
    return JSON.stringify(rows);
  }
}

const rows = [
  { name: "keyboard", total: 120 },
  { name: "monitor", total: 900 },
];

new CsvReport().generate(rows);
new JsonReport().generate(rows);
```

## Resources

- 🚀 <https://refactoring.guru/design-patterns/template-method>
- <https://pl.wikipedia.org/wiki/Metoda_szablonowa_(wzorzec_projektowy)>
- <https://www.dofactory.com/javascript/template-method-design-pattern>
- <https://en.wikipedia.org/wiki/Template_method_pattern>
