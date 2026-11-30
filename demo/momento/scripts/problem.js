// Pattern: Memento

console.log("%cFile: problem.js", "color: red");

{
  class Editor {
    constructor() {
      this.state = { text: "", cursor: 0 };
    }
    type(words) {
      this.state.text += words;
      this.state.cursor = this.state.text.length;
    }
  }

  const editor = new Editor();
  const history = [];

  editor.type("Hello");
  history.push(editor.state); // saves a reference, not a snapshot

  editor.type(" World");

  editor.state = history.pop(); // "undo"
  console.log(editor.state.text); // 'Hello World' - nothing was restored

  // The history reaches into the internals of Editor,
  // so every change of its fields breaks the code outside.
}
