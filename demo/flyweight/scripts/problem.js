// Pattern: Flyweight

console.log("%cFile: problem.js", "color: red");

{
  class Tree {
    constructor(x, y, name, color) {
      this.x = x;
      this.y = y;
      this.name = name;
      this.color = color;
      // Heavy data, identical for every tree of the same kind
      this.texture = new Array(1000).fill(`${name}-${color}`);
    }
  }

  const forest = [];

  for (let i = 0; i < 1000; i++) {
    const name = i % 2 === 0 ? "oak" : "pine";
    forest.push(new Tree(i, i * 2, name, "green"));
  }

  const textures = new Set(forest.map((tree) => tree.texture));
  console.log({ trees: forest.length, textures: textures.size });

  // 1000 trees keep 1000 copies of a texture, although there are only 2 kinds
}
