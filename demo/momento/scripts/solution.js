// Pattern: Memento

console.log("%cFile: solution.js", "color: green");

{
  // Memento: immutable snapshot, opaque for everybody except Editor.
  class Memento {
    constructor(state) {
      this.state = Object.freeze({ ...state });
    }
  }

  // Originator: the only one who creates and reads snapshots.
  class Editor {
    constructor() {
      this.text = "";
      this.cursor = 0;
    }
    type(words) {
      this.text += words;
      this.cursor = this.text.length;
    }
    save() {
      return new Memento({ text: this.text, cursor: this.cursor });
    }
    restore(memento) {
      this.text = memento.state.text;
      this.cursor = memento.state.cursor;
    }
  }

  // Caretaker: keeps snapshots, never looks inside.
  const history = [];
  const editor = new Editor();

  editor.type("Hello");
  history.push(editor.save());

  editor.type(" World");
  console.log(editor.text); // 'Hello World'

  editor.restore(history.pop());
  console.log(editor.text); // 'Hello'
  console.log(editor.cursor); // 5
}
