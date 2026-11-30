# KISS = keep it simple, stupid

> PL: Nie komplikuj

## Preview 🎉

- <a href="./demo/keep-it-simple-stupid/">demo/keep-it-simple-stupid</a>

## Description

**KISS** to zasada, według której najlepsze jest najprostsze rozwiązanie,
jakie spełnia wymagania. Kod czyta się wielokrotnie częściej, niż pisze, więc
każda warstwa, klasa i poziom abstrakcji musi na siebie zarobić. Jeśli problem
da się rozwiązać trzema linijkami, to trzy linijki są dobrą odpowiedzią.

Proste nie znaczy prymitywne ani „na skróty". Chodzi o to, żeby nie dokładać
złożoności, której problem nie wymaga: wzorców użytych dla samych wzorców,
konfiguracji bez drugiej wartości, fabryk tworzących jedną klasę. Blisko
spokrewniona zasada to
[YAGNI](chapters/patterns/misc/you-arent-gonna-need-it.md).

- Use Cases (kiedy stosować)
  - Zawsze, a zwłaszcza gdy kusi „eleganckie" rozwiązanie z kilkoma warstwami.
  - Podczas code review: czy nową osobę da się w ten kod wprowadzić w 5 minut?
  - Przy refaktoryzacji kodu, w którym trudno znaleźć właściwą logikę.
- Pros
  - Kod łatwo przeczytać, przetestować i zmienić.
  - Mniej miejsc, w których może ukryć się błąd.
  - Szybsze wdrożenie nowych osób w projekt.
- Cons
  - „Proste" jest subiektywne i zależy od doświadczenia zespołu.
  - Zbyt dosłownie rozumiane prowadzi do kopiowania kodu
    (konflikt z [DRY](chapters/patterns/misc/dont-repeat-yourself.md)).
  - Rozwiązanie proste dziś może wymagać przebudowy, gdy wymagania urosną.

## Diagram

```mermaid
flowchart TD
    Task[Zadanie: suma liczb parzystych] --> Question{Czy problem wymaga abstrakcji?}
    Question -->|Nie| Simple[Jedna funkcja: filter i reduce]
    Question -->|Tak, jest realna potrzeba| Complex[Dodaj tyle struktury, ile trzeba]
```

## Example

### Problem - cztery klasy do zsumowania liczb

Specyfikacja, fabryka, akumulator i pipeline. Wszystko działa, ale żeby
zrozumieć, że kod sumuje liczby parzyste, trzeba przeczytać 50 linii.

```js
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
```

### Solution - jedna funkcja

```js
function sumEvenNumbers(values) {
  return values
    .filter((value) => value % 2 === 0)
    .reduce((total, value) => total + value, 0);
}

const sum = sumEvenNumbers([1, 2, 3, 4, 5, 6]);

console.log({ sum });
```

## Resources

- <https://en.wikipedia.org/wiki/KISS_principle>
- <https://martinfowler.com/bliki/BeckDesignRules.html>
