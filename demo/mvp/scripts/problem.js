// Pattern: MVP

console.log("%cFile: problem.js", "color: red");

{
  const $counter = document.querySelector("#counter");
  const $increment = document.querySelector("#increment");

  // State, business rule and rendering are tangled in one event handler
  let count = 0;

  $increment.addEventListener("click", () => {
    if (count < 5) {
      count++;
    }
    $counter.textContent = count === 5 ? "5 (max)" : String(count);
  });

  // How to test the "max 5" rule without a browser and without clicking?
}
