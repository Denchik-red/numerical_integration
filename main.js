import { InputHandler } from "./input.js";
import { printTable } from "console-table-printer";

const inputHandler = new InputHandler();

async function main() {
  const type = await inputHandler.getFromVariants("Введите тип ввода данных", [
    "ввести все точки",
    "ввести отрезок",
  ]);
  const n = await inputHandler.getNumberInRange(
    "Введите количество отрезков(от 1 до 6):",
    [1, 6],
  );
  const data = [];

  if (type === "ввести все точки") {
    for (let i = 0; i <= n; i++) {
      const x = await inputHandler.getNumber("Введите x:");
      const y = await inputHandler.getNumber("Введите y:");
      data.push({ i: i + 1, x, y });
    }
  } else if (type === "ввести отрезок") {
    const a = await inputHandler.getNumber("Введите начало отрезка: ");
    const b = await inputHandler.getNumber("Введите конец отрезка:");
    const formula = await inputHandler.getFormula("Введите формулу:");
    for (let i = 0; i <= n; i++) {
      const x = a + ((b - a) / n) * i;
      const y = formula.evaluate({ x });
      data.push({ i: i + 1, x, y });
    }
  }
  printTable(data);

  // --- Вычисление и отображение результатов ---

  const resultNewtonCotes = formulaNewtonCotes(data);
  const resultRectangle = rectangleFormula(data);
  const resultTrapezoid = trapezoidFormula(data);
  const resultSimpson = simpsonFormula(data);

  const results = [
    { Метод: "Ньютона-Котеса", Результат: resultNewtonCotes },
    { Метод: "Прямоугольников", Результат: resultRectangle },
    { Метод: "Трапеций", Результат: resultTrapezoid },
    { Метод: "Симпсона", Результат: resultSimpson },
  ];
  console.log("\n--- Результаты вычислений ---");
  printTable(results);

  inputHandler.close();
}

function formulaNewtonCotes(data) {
  class coefficientsCotes {
    static getCoefficients(n) {
      switch (n) {
        case 1:
          return [1 / 2, 1 / 2];
        case 2:
          return [1 / 6, 4 / 6, 1 / 6];
        case 3:
          return [1 / 8, 3 / 8, 3 / 8, 1 / 8];
        case 4:
          return [7 / 90, 16 / 45, 2 / 15, 16 / 45, 7 / 90];
        case 5:
          return [19 / 288, 25 / 96, 25 / 144, 25 / 144, 25 / 96, 19 / 288];
        case 6:
          return [
            41 / 840,
            9 / 35,
            9 / 280,
            34 / 105,
            9 / 280,
            9 / 35,
            41 / 840,
          ];
        default:
          throw new Error(
            "Коффициенты не найдены для данного количества отрезков",
          );
      }
    }
  }
  const coefficients = coefficientsCotes.getCoefficients(data.length - 1);
  return data.reduce((accumulator, current, index) => {
    accumulator +=
      coefficients[index] * (data[data.length - 1].x - data[0].x) * current.y;
    return accumulator;
  }, 0);
}

function rectangleFormula(data) {
  return (
    ((data[data.length - 1].x - data[0].x) / (data.length - 1)) *
    data.reduce((accumulator, current, index) => {
      if (index === data.length - 1) {
        return accumulator;
      }
      return accumulator + current.y;
    }, 0)
  );
}

function trapezoidFormula(data) {
  const n = data.length - 1;
  if (n <= 0) {
    return 0;
  }
  const h = (data[n].x - data[0].x) / n;
  const sum = data.reduce((acc, point, index) => {
    if (index === 0 || index === n) return acc + point.y;
    return acc + 2 * point.y;
  }, 0);
  return (h / 2) * sum;
}

function simpsonFormula(data) {
  const n = data.length - 1;
  if (n <= 0) {
    return 0;
  }
  if (n % 2 !== 0) {
    console.warn(
      "Для метода Симпсона количество отрезков должно быть четным. Результат может быть неточным.",
    );
  }

  const h = (data[n].x - data[0].x) / n;
  const sum = data.reduce((accumulator, point, index) => {
    if (index === 0 || index === n) return accumulator + point.y;
    if (index % 2 === 1) return accumulator + 4 * point.y;
    return accumulator + 2 * point.y;
  }, 0);

  return (h / 3) * sum;
}
main();
