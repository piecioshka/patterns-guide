// Pattern: Composite

console.log("%cFile: solution.js", "color: green");

{
  // Leaf
  class File {
    constructor(name, size) {
      this.name = name;
      this.size = size;
    }
    getSize() {
      return this.size;
    }
  }

  // Composite: has the same interface as a leaf and delegates to children
  class Folder {
    constructor(name) {
      this.name = name;
      this.children = [];
    }
    add(child) {
      this.children.push(child);
      return this;
    }
    getSize() {
      return this.children.reduce((total, child) => total + child.getSize(), 0);
    }
  }

  const root = new Folder("root")
    .add(new File("readme.md", 10))
    .add(new Folder("src").add(new File("index.js", 30)));

  // The client treats a single file and a whole tree the same way
  console.log({ size: root.getSize() });
  console.log({ size: new File("notes.txt", 5).getSize() });
}
