// Pattern: KISS = keep it simple, stupid

console.log("%cFile: problem.js", "color: red");

{
  class EvenNumberSpecification {
    isSatisfiedBy(value) {
      return value % 2 === 0;
    }
  }

  class SpecificationFactory {
    static create(type) {
      const registry = { even: EvenNumberSpecification };
      return new registry[type]();
    }
  }

  class SumAccumulator {
    constructor() {
      this.state = { total: 0 };
    }

    accumulate(value) {
      this.state = { ...this.state, total: this.state.total + value };
    }

    getResult() {
      return this.state.total;
    }
  }

  class NumberProcessingPipeline {
    constructor(specification, accumulator) {
      this.specification = specification;
      this.accumulator = accumulator;
    }

    process(values) {
      for (let index = 0; index < values.length; index++) {
        if (this.specification.isSatisfiedBy(values[index])) {
          this.accumulator.accumulate(values[index]);
        }
      }
      return this.accumulator.getResult();
    }
  }

  const pipeline = new NumberProcessingPipeline(
    SpecificationFactory.create("even"),
    new SumAccumulator(),
  );
  const sum = pipeline.process([1, 2, 3, 4, 5, 6]);

  console.log({ sum });
}
