// Pattern: Two-way Data Binding

console.log("%cFile: solution.js", "color: green");

{
  function bind(state, key, $input, $output) {
    const render = () => {
      $input.value = state[key];
      $output.textContent = state[key];
    };

    // Model -> View: every write to the model refreshes the view
    const model = new Proxy(state, {
      set(target, property, value) {
        target[property] = value;
        if (property === key) {
          render();
        }
        return true;
      },
    });

    // View -> Model: every keystroke writes to the model
    $input.addEventListener("input", () => {
      model[key] = $input.value;
    });

    render();
    return model;
  }

  const $input = document.querySelector("#name");
  const $greeting = document.querySelector("#greeting");
  const $reset = document.querySelector("#reset");

  const model = bind({ name: "Piotr" }, "name", $input, $greeting);

  $reset.addEventListener("click", () => {
    model.name = "";
    console.log({ model: model.name, input: $input.value });
  });
}
