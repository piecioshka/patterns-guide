// Pattern: Template Method

console.log("%cFile: problem.js", "color: red");

{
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
}
