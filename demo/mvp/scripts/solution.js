// Pattern: MVP

console.log("%cFile: solution.js", "color: green");

{
  // Model: data and business rules, knows nothing about the UI
  class CounterModel {
    constructor(max) {
      this.count = 0;
      this.max = max;
    }
    increment() {
      if (this.count < this.max) {
        this.count++;
      }
    }
    isMax() {
      return this.count === this.max;
    }
  }

  // View: passive, only displays text and forwards user events
  class CounterView {
    constructor($counter, $increment) {
      this.$counter = $counter;
      this.$increment = $increment;
    }
    onIncrement(handler) {
      this.$increment.addEventListener("click", handler);
    }
    showCount(text) {
      this.$counter.textContent = text;
    }
  }

  // Presenter: reacts to view events, updates the model, formats the output
  class CounterPresenter {
    constructor(model, view) {
      this.model = model;
      this.view = view;
      this.view.onIncrement(() => this.increment());
    }
    increment() {
      this.model.increment();
      const { count } = this.model;
      this.view.showCount(
        this.model.isMax() ? `${count} (max)` : String(count),
      );
    }
  }

  const view = new CounterView(
    document.querySelector("#counter"),
    document.querySelector("#increment"),
  );

  new CounterPresenter(new CounterModel(5), view);

  // In a test, the view is replaced by a fake object with the same two methods
}
