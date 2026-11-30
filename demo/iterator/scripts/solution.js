// Pattern: Iterator

console.log("%cFile: solution.js", "color: green");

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
    // Iterator: hides the traversal behind next().
    [Symbol.iterator]() {
      let node = this.head;
      return {
        next() {
          if (!node) {
            return { done: true, value: undefined };
          }
          const value = node.title;
          node = node.next;
          return { done: false, value };
        },
      };
    }
  }

  const playlist = new Playlist();
  playlist.add("Intro");
  playlist.add("Main Theme");
  playlist.add("Outro");

  // The client does not know how the songs are stored.
  for (const title of playlist) {
    console.log(title);
  }

  // The whole language cooperates with the iteration protocol.
  const titles = [...playlist];
  const [first] = playlist;
  console.log({ titles, first });
}
