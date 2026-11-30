# Software Design Patterns / Behavioral / Command

> PL: Polecenie

## Preview 🎉

- <a href="./demo/command/">demo/command</a>

## Description

**Polecenie** to wzorzec behawioralny, który zamienia wywołanie operacji
w samodzielny obiekt. Taki obiekt trzyma wszystko, co potrzebne do wykonania
akcji: odbiorcę, parametry i sposób działania. Zwykłe wywołanie metody znika
zaraz po wykonaniu, a polecenie można przechować, przekazać dalej, ustawić
w kolejce albo cofnąć.

We wzorcu występują trzy role: **invoker** (wywołujący, np. przycisk albo
historia operacji) uruchamia polecenie, **command** (polecenie) wie, co
zrobić, a **receiver** (odbiorca) wykonuje właściwą pracę. Wywołujący nie
zna odbiorcy - zna tylko metodę `execute()`.

- Use Cases (kiedy stosować)
  - Cofanie i ponawianie operacji (undo/redo).
  - Kolejkowanie, planowanie albo logowanie operacji do późniejszego odtworzenia.
  - Ta sama akcja uruchamiana z wielu miejsc (przycisk, menu, skrót klawiaturowy).
- Pros
  - [Single Responsibility Principle](chapters/patterns/solid/single-responsibility-principle.md) -
    kod wywołujący operację jest oddzielony od kodu, który ją wykonuje.
  - [Open-Closed Principle](chapters/patterns/solid/open-closed-principle.md) -
    nowe polecenie dodajesz bez zmiany wywołującego.
  - Polecenia można składać w większe (makra) i wykonywać z opóźnieniem.
- Cons
  - Każda operacja to osobna klasa, więc kodu przybywa.
  - Cofanie bywa trudne, gdy operacja jest nieodwracalna albo ma skutki uboczne
    (wtedy pomaga [Memento](chapters/patterns/sdp/sdpb/memento.md)).

## Diagram

```mermaid
classDiagram
    class CommandHistory {
        +run(command)
        +undo()
    }
    class Command {
        <<interface>>
        +execute()
        +undo()
    }
    class AddCommand
    class MultiplyCommand
    class Calculator {
        +value
    }
    CommandHistory --> Command : uruchamia i pamięta
    Command <|.. AddCommand
    Command <|.. MultiplyCommand
    AddCommand --> Calculator : zmienia
    MultiplyCommand --> Calculator : zmienia
```

## Example

### Problem - wywołania znikają bez śladu

```js
class Calculator {
  constructor() {
    this.value = 0;
  }
  add(amount) {
    this.value += amount;
  }
  multiply(factor) {
    this.value *= factor;
  }
}

const calculator = new Calculator();
calculator.add(5);
calculator.multiply(3);
console.log(calculator.value); // 15

// How to undo the last operation?
// The calls are gone, nobody remembers what was executed and in what order.
```

### Solution - operacja jako obiekt z `execute()` i `undo()`

```js
// Receiver: knows how to do the actual work.
class Calculator {
  constructor() {
    this.value = 0;
  }
}

// Commands: each operation is an object with execute() and undo().
class AddCommand {
  constructor(calculator, amount) {
    this.calculator = calculator;
    this.amount = amount;
  }
  execute() {
    this.calculator.value += this.amount;
  }
  undo() {
    this.calculator.value -= this.amount;
  }
}

class MultiplyCommand {
  constructor(calculator, factor) {
    this.calculator = calculator;
    this.factor = factor;
  }
  execute() {
    // Remember the state, because dividing back breaks for 0 and fractions
    this.previous = this.calculator.value;
    this.calculator.value *= this.factor;
  }
  undo() {
    this.calculator.value = this.previous;
  }
}

// Invoker: runs commands and remembers them.
class CommandHistory {
  constructor() {
    this.commands = [];
  }
  run(command) {
    command.execute();
    this.commands.push(command);
  }
  undo() {
    const command = this.commands.pop();
    if (command) {
      command.undo();
    }
  }
}

const calculator = new Calculator();
const history = new CommandHistory();

history.run(new AddCommand(calculator, 5));
history.run(new MultiplyCommand(calculator, 3));
console.log(calculator.value); // 15

history.undo();
console.log(calculator.value); // 5

history.undo();
console.log(calculator.value); // 0
```

Historia nie wie, czym jest dodawanie czy mnożenie. Wystarczy jej, że każde
polecenie umie się wykonać i wycofać.

## Resources

- 🚀 <https://refactoring.guru/design-patterns/command>
- <https://jsmanifest.com/command-design-pattern-in-javascript/>
- <https://www.dofactory.com/javascript/command-design-pattern>
- <https://addyosmani.com/resources/essentialjsdesignpatterns/book/#commandpatternjavascript>
- <https://en.wikipedia.org/wiki/Command_pattern>
- PL: <http://www.algorytm.org/wzorce-projektowe/polecenie-command.html>
- PL: <https://devszczepaniak.pl/wzorzec-projektowy-command-polecenie/>
- PL: <http://jsdn.pl/wzorzec-polecenia-w-javascripcie/>
