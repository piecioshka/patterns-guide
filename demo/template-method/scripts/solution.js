// Pattern: Template Method

console.log("%cFile: solution.js", "color: green");

{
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
}
