// Pattern: PubSub

console.log("%cFile: problem.js", "color: red");

{
  const analytics = {
    track(payload) {
      console.log("analytics", payload.random);
    },
  };

  const logger = {
    log(payload) {
      console.log("logger", payload.random);
    },
  };

  const button = {
    click() {
      const payload = { random: Math.random() };
      // The publisher knows every receiver by name.
      analytics.track(payload);
      logger.log(payload);
    },
  };

  button.click();

  // A new receiver = editing the button.
}
