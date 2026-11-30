// Pattern: Pipes-And-Filters

console.log("%cFile: solution.js", "color: green");

{
  // Filters: small, independent steps with the same interface.
  // Each takes a message and returns a message (or null to drop it)
  const decode = (rawMessage) => JSON.parse(rawMessage);

  const authenticate = (message) => {
    if (message.token === "secret") return message;
    console.log("Rejected: not authenticated");
    return null;
  };

  const createDeduplicator = () => {
    const seenIds = new Set();
    return (message) => {
      if (seenIds.has(message.id)) {
        console.log("Rejected: duplicate");
        return null;
      }
      seenIds.add(message.id);
      return message;
    };
  };

  const acceptOrder = (message) => {
    console.log("Order accepted", message.id);
    return message;
  };

  // Pipes: connect the output of one filter to the input of the next one
  const createPipeline = (...filters) => {
    return (input) => {
      return filters.reduce((message, filter) => {
        return message === null ? null : filter(message);
      }, input);
    };
  };

  const handleOrder = createPipeline(
    decode,
    authenticate,
    createDeduplicator(),
    acceptOrder,
  );

  handleOrder('{"id":1,"token":"secret"}');
  handleOrder('{"id":1,"token":"secret"}');
  handleOrder('{"id":2,"token":"oops"}');
}
