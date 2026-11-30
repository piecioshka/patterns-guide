// Pattern: Abstract Factory

console.log("%cFile: solution.js", "color: green");

{
  class LightButton {
    render() {
      return "[ light button ]";
    }
  }

  class DarkButton {
    render() {
      return "[ dark button ]";
    }
  }

  class LightInput {
    render() {
      return "| light input |";
    }
  }

  class DarkInput {
    render() {
      return "| dark input |";
    }
  }

  // Each factory creates a whole family of matching products
  class LightThemeFactory {
    createButton() {
      return new LightButton();
    }
    createInput() {
      return new LightInput();
    }
  }

  class DarkThemeFactory {
    createButton() {
      return new DarkButton();
    }
    createInput() {
      return new DarkInput();
    }
  }

  // The client depends only on the factory interface
  function renderForm(factory) {
    const button = factory.createButton();
    const input = factory.createInput();
    return `${input.render()} ${button.render()}`;
  }

  console.log(renderForm(new LightThemeFactory()));
  console.log(renderForm(new DarkThemeFactory()));
}
