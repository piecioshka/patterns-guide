// Pattern: Iterator

console.log("%cFile: problem.js", "color: red");

{
  class Playlist {
    constructor() {
      this.head = null;
    }
    add(title) {
      const node = { title, next: null };
      if (!this.head) {
        this.head = node;
        return;
      }
      let last = this.head;
      while (last.next) {
        last = last.next;
      }
      last.next = node;
    }
  }

  const playlist = new Playlist();
  playlist.add("Intro");
  playlist.add("Main Theme");
  playlist.add("Outro");

  // The client must know that Playlist is a linked list.
  let node = playlist.head;
  while (node) {
    console.log(node.title);
    node = node.next;
  }

  // If Playlist switches to an array, every loop like this one breaks.
  // And the built-in tools do not work:
  // for (const title of playlist) {} // TypeError: playlist is not iterable
}
