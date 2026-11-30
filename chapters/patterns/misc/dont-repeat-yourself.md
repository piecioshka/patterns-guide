# DRY = Don't Repeat Yourself

> PL: Nie powtarzaj się

## Preview 🎉

- <a href="./demo/dont-repeat-yourself/">demo/dont-repeat-yourself</a>

## Description

**DRY** mówi, że każda informacja w systemie (reguła biznesowa, wzór, stała)
powinna mieć _jedno_ miejsce, w którym jest zapisana. Gdy ta sama wiedza żyje
w kilku kopiach, każda zmiana wymaga odnalezienia wszystkich, a pierwsza
pominięta kopia staje się błędem.

W praktyce najczęściej oznacza to:

- Wydzielić podobne kawałki kodu do jednej funkcji

Uwaga: DRY dotyczy _wiedzy_, a nie liter. Dwa fragmenty, które dziś wyglądają
tak samo, ale zmieniają się z różnych powodów, nie są duplikacją. Sklejenie
ich na siłę daje gorszy efekt niż kopia. Pomaga „reguła trzech": wydzielaj
dopiero przy trzecim powtórzeniu.

- Use Cases (kiedy stosować)
  - Ten sam wzór, walidacja albo stała pojawia się w kilku miejscach.
  - Poprawka błędu wymaga zmiany w więcej niż jednym pliku.
  - Kopiujesz fragment kodu i zmieniasz w nim tylko nazwy.
- Pros
  - Zmianę robisz raz, w jednym miejscu.
  - Mniej kodu do czytania i testowania.
  - Kopie nie mogą się rozjechać, bo ich nie ma.
- Cons
  - Zbyt wczesna abstrakcja wiąże ze sobą rzeczy, które tylko wyglądają
    podobnie (łamie [KISS](chapters/patterns/misc/keep-it-simple-stupid.md)
    i [YAGNI](chapters/patterns/misc/you-arent-gonna-need-it.md)).
  - Wspólna funkcja obrasta flagami i parametrami pod każdy przypadek.
  - Więcej zależności między modułami: zmiana w jednym miejscu dotyka wielu.

## Diagram

```mermaid
flowchart LR
    Cart[getCartTotal] --> Total[getTotal]
    Invoice[getInvoiceTotal] --> Total
    Email[getEmailTotal] --> Total
    Total --> Rate[TAX_RATE]
```

Wszystkie miejsca, które potrzebują sumy, korzystają z jednej funkcji i jednej
stałej.

## Example

### Problem - trzy kopie tego samego wzoru

Stawka podatku zmieniła się, ale jedną kopię pominięto. E-mail pokazuje inną
kwotę niż koszyk i faktura.

```js
function getCartTotal(items) {
  let total = 0;
  for (const item of items) {
    total += item.price * item.quantity * 1.23;
  }
  return total.toFixed(2) + " PLN";
}

function getInvoiceTotal(items) {
  let total = 0;
  for (const item of items) {
    total += item.price * item.quantity * 1.23;
  }
  return total.toFixed(2) + " PLN";
}

function getEmailTotal(items) {
  let total = 0;
  for (const item of items) {
    // The tax rate changed, but this copy was missed
    total += item.price * item.quantity * 1.22;
  }
  return total.toFixed(2) + " PLN";
}

const items = [{ price: 100, quantity: 2 }];

console.log({
  cart: getCartTotal(items),
  invoice: getInvoiceTotal(items),
  email: getEmailTotal(items),
});
```

### Solution - jedno źródło prawdy

```js
// Single source of truth for the tax rate and the calculation
const TAX_RATE = 0.23;

function getTotal(items) {
  const net = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const gross = net * (1 + TAX_RATE);
  return gross.toFixed(2) + " PLN";
}

const items = [{ price: 100, quantity: 2 }];

console.log({
  cart: getTotal(items),
  invoice: getTotal(items),
  email: getTotal(items),
});
```

## Resources

- <https://en.wikipedia.org/wiki/Don%27t_repeat_yourself>
- <https://en.wikipedia.org/wiki/Rule_of_three_(computer_programming)>
