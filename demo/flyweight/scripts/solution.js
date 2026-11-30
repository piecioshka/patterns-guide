// Pattern: Flyweight

console.log("%cFile: solution.js", "color: green");

{
  // Flyweight: shared (intrinsic) state, the same for many trees
  class TreeType {
    constructor(name, color) {
      this.name = name;
      this.color = color;
      this.texture = new Array(1000).fill(`${name}-${color}`);
    }
  }

  // The factory hands out an existing flyweight instead of creating a new one
  class TreeTypeFactory {
    constructor() {
      this.types = new Map();
    }
    getType(name, color) {
      const key = `${name}:${color}`;
      if (!this.types.has(key)) {
        this.types.set(key, new TreeType(name, color));
      }
      return this.types.get(key);
    }
  }

  // Context: unique (extrinsic) state plus a reference to the flyweight
  class Tree {
    constructor(x, y, type) {
      this.x = x;
      this.y = y;
      this.type = type;
    }
  }

  const factory = new TreeTypeFactory();
  const forest = [];

  for (let i = 0; i < 1000; i++) {
    const name = i % 2 === 0 ? "oak" : "pine";
    forest.push(new Tree(i, i * 2, factory.getType(name, "green")));
  }

  const textures = new Set(forest.map((tree) => tree.type.texture));
  console.log({ trees: forest.length, textures: textures.size });
}
