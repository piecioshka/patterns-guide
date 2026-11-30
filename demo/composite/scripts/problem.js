// Pattern: Composite

console.log("%cFile: problem.js", "color: red");

{
  class File {
    constructor(name, size) {
      this.name = name;
      this.size = size;
    }
  }

  class Folder {
    constructor(name) {
      this.name = name;
      this.children = [];
    }
    add(child) {
      this.children.push(child);
      return this;
    }
  }

  // The client has to tell leaves from containers and walk the tree itself
  function getSize(node) {
    if (node instanceof File) {
      return node.size;
    }
    if (node instanceof Folder) {
      let total = 0;
      for (const child of node.children) {
        total += getSize(child);
      }
      return total;
    }
    throw new Error("Unknown node type");
  }

  const root = new Folder("root")
    .add(new File("readme.md", 10))
    .add(new Folder("src").add(new File("index.js", 30)));

  console.log({ size: getSize(root) });

  // Every new node type (e.g. Shortcut) means another "if" in every client
}
