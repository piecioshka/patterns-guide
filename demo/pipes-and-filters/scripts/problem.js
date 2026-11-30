// Pattern: Pipes-And-Filters

console.log("%cFile: problem.js", "color: red");

{
  const seenIds = new Set();

  // One big step: decoding, authentication, de-duplication
  // and the business logic are glued together
  function handleOrder(rawMessage) {
    const message = JSON.parse(rawMessage);

    if (message.token !== "secret") {
      console.log("Rejected: not authenticated");
      return;
    }

    if (seenIds.has(message.id)) {
      console.log("Rejected: duplicate");
      return;
    }
    seenIds.add(message.id);

    console.log("Order accepted", message.id);
  }

  handleOrder('{"id":1,"token":"secret"}');
  handleOrder('{"id":1,"token":"secret"}');
  handleOrder('{"id":2,"token":"oops"}');

  // How to reuse only the authentication for another message type?
  // How to change the order of the steps or test a single one?
}
