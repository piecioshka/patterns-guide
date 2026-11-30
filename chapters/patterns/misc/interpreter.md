# Interpreter

> PL: Interpretator

## Preview 🎉

- <a href="./demo/interpreter/">demo/interpreter</a>

## Description

**Interpreter** to wzorzec behawioralny do obsługi prostego języka: formuł,
reguł, filtrów, zapytań. Każda reguła gramatyki dostaje własną klasę z metodą
`interpret(context)`, a zdanie w tym języku staje się drzewem obiektów
(drzewem składniowym).

Wyrażenia dzielą się na terminalne (liście drzewa, np. zmienna albo liczba) i
nieterminalne (węzły, które składają wynik ze swoich dzieci, np. dodawanie).
Wywołanie `interpret()` na korzeniu schodzi rekurencyjnie w dół drzewa.
Kontekst niesie dane potrzebne w trakcie obliczeń, np. wartości zmiennych.
Parsowanie tekstu do drzewa to osobny krok i nie jest częścią samego wzorca.

- Use Cases (kiedy stosować)
  - Mały język dziedzinowy: formuły cenowe, reguły rabatów, warunki filtrów.
  - To samo wyrażenie jest obliczane wiele razy dla różnych danych.
  - Gramatyka jest prosta i rzadko się zmienia.
- Pros
  - Nowa reguła gramatyki to nowa klasa, bez edycji istniejących
    ([Open-Closed Principle](chapters/patterns/solid/open-closed-principle.md)).
  - Drzewo wyrażeń można przechowywać, przekazywać i wykonywać wielokrotnie.
  - Każdą regułę testuje się osobno.
- Cons
  - Przy bogatej gramatyce liczba klas rośnie lawinowo; wtedy lepszy jest
    generator parserów albo gotowa biblioteka.
  - Rekurencyjne chodzenie po drzewie jest wolniejsze od kodu napisanego
    wprost.
  - Wzorzec nie mówi, jak zbudować drzewo, więc parser trzeba napisać osobno.

Drzewo wyrażeń ma tę samą budowę co
[Composite](chapters/patterns/sdp/sdps/composite.md): liście i węzły mają
wspólny interfejs.

## Diagram

```mermaid
classDiagram
    class Expression {
        <<interface>>
        +interpret(context)
    }
    class VariableExpression {
        +name
        +interpret(context)
    }
    class AddExpression {
        +left
        +right
        +interpret(context)
    }
    class MultiplyExpression {
        +left
        +right
        +interpret(context)
    }
    Expression <|.. VariableExpression
    Expression <|.. AddExpression
    Expression <|.. MultiplyExpression
    AddExpression o-- Expression : left, right
    MultiplyExpression o-- Expression : left, right
```

## Example

### Problem - parsowanie i znaczenie reguł w jednej funkcji

Formuła w notacji postfiksowej (`price quantity * shipping +`) jest liczona
przez jedną funkcję. Każda nowa reguła to kolejna gałąź `if`, a tekst jest
parsowany od zera przy każdym wywołaniu.

```js
// Tiny language (postfix notation): "price quantity * shipping +"
function evaluate(input, variables) {
  const stack = [];

  for (const token of input.split(" ")) {
    // Parsing and the meaning of every rule are tangled together
    if (token === "+") {
      const right = stack.pop();
      const left = stack.pop();
      stack.push(left + right);
    } else if (token === "*") {
      const right = stack.pop();
      const left = stack.pop();
      stack.push(left * right);
    } else {
      stack.push(variables[token]);
    }
    // A new rule (e.g. "-") = one more branch in this function
  }

  return stack.pop();
}

const formula = "price quantity * shipping +";

// The text is parsed from scratch on every call
console.log(evaluate(formula, { price: 10, quantity: 3, shipping: 5 })); // 35
console.log(evaluate(formula, { price: 2, quantity: 10, shipping: 0 })); // 20
```

### Solution - jedna klasa na regułę gramatyki

```js
// Terminal expression: reads a value from the context
class VariableExpression {
  constructor(name) {
    this.name = name;
  }
  interpret(context) {
    return context[this.name];
  }
}

// Non-terminal expressions: one class per grammar rule
class AddExpression {
  constructor(left, right) {
    this.left = left;
    this.right = right;
  }
  interpret(context) {
    return this.left.interpret(context) + this.right.interpret(context);
  }
}

class MultiplyExpression {
  constructor(left, right) {
    this.left = left;
    this.right = right;
  }
  interpret(context) {
    return this.left.interpret(context) * this.right.interpret(context);
  }
}

// A new rule = a new class and one entry here
const operators = { "+": AddExpression, "*": MultiplyExpression };

// The parser only builds the tree of expressions
function parse(input) {
  const stack = [];
  for (const token of input.split(" ")) {
    if (token in operators) {
      const right = stack.pop();
      const left = stack.pop();
      stack.push(new operators[token](left, right));
    } else {
      stack.push(new VariableExpression(token));
    }
  }
  return stack.pop();
}

// Parsed once, interpreted many times with different contexts
const formula = parse("price quantity * shipping +");

console.log(formula.interpret({ price: 10, quantity: 3, shipping: 5 })); // 35
console.log(formula.interpret({ price: 2, quantity: 10, shipping: 0 })); // 20
```

## Resources

- <https://www.dofactory.com/javascript/interpreter-design-pattern>
- <https://en.wikipedia.org/wiki/Interpreter_pattern>
