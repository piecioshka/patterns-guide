// Pattern: Abstract Factory

console.log("%cFile: problem.js", "color: red");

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

  // The client knows every concrete class and repeats the same condition
  function renderForm(theme) {
    const button = theme === "dark" ? new DarkButton() : new LightButton();
    const input = theme === "dark" ? new LightInput() : new LightInput(); // bug!
    return `${input.render()} ${button.render()}`;
  }

  console.log(renderForm("light"));
  console.log(renderForm("dark")); // light input next to a dark button
}
