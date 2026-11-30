// Pattern: Two-way Data Binding

console.log("%cFile: problem.js", "color: red");

{
  const $input = document.querySelector("#name");
  const $greeting = document.querySelector("#greeting");
  const $reset = document.querySelector("#reset");

  const model = { name: "Piotr" };

  // View -> Model: works, but the handler has to refresh the view by hand
  $input.addEventListener("input", () => {
    model.name = $input.value;
    $greeting.textContent = model.name;
  });

  // Model -> View: nobody is notified, so the view goes out of sync
  $reset.addEventListener("click", () => {
    model.name = "";
    console.log({ model: model.name, input: $input.value });
  });

  // The initial value never reaches the view either
  console.log({ model: model.name, input: $input.value });
}
