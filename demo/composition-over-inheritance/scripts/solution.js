// Pattern: Composition over inheritance

console.log("%cFile: solution.js", "color: green");

{
  // Small, independent behaviors
  const canEat = (state) => ({
    eat: () => `${state.name} eats`,
  });

  const canFly = (state) => ({
    fly: () => `${state.name} flies`,
  });

  const canSwim = (state) => ({
    swim: () => `${state.name} swims`,
  });

  // Objects are assembled from the behaviors they really have
  function createDuck(name) {
    const state = { name };
    return Object.assign({}, canEat(state), canFly(state), canSwim(state));
  }

  function createPenguin(name) {
    const state = { name };
    return Object.assign({}, canEat(state), canSwim(state));
  }

  const duck = createDuck("Duck");
  console.log(duck.eat());
  console.log(duck.fly());
  console.log(duck.swim());

  const penguin = createPenguin("Penguin");
  console.log(penguin.swim());
  console.log(typeof penguin.fly); // "undefined" (nothing to break)
}
