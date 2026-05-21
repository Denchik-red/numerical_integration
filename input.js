import readline from "readline/promises";
import { parse } from "mathjs";

export class InputHandler {
  constructor() {
    this.rl = readline.createInterface({
      input: process.stdin,
      output: process.stdout,
    });
  }

  question(title) {
    return this.rl.question(title);
  }

  async getNumber(title) {
    while (true) {
      const answer = await this.question(title);
      const number = parseFloat(answer);
      if (!isNaN(number)) {
        return number;
      }
      console.info(`Ошибочный ввод: "${answer}". Введите число.`);
    }
  }

  async getNumberInRange(title, range) {
    while (true) {
      const answer = await this.question(title);
      const number = parseFloat(answer);
      if (!isNaN(number) && number >= range[0] && number <= range[1]) {
        return number;
      }
      console.info(
        `Ошибочный ввод: "${answer}". Введите число от ${range[0]} до ${range[1]}.`,
      );
    }
  }

  async getFormula(title) {
    while (true) {
      const formula = await this.question(title);
      try {
        const node = parse(formula);
        if (node) {
          return node;
        }
        console.info(
          `Ошибочный ввод: "${formula}". Введите корректную формулу.`,
        );
      } catch (error) {
        console.error(error);
        console.info(
          `Ошибочный ввод: "${formula}". Введите корректную формулу.`,
        );
      }
    }
  }

  async getFromVariants(title, variants) {
    while (true) {
      const answer = await this.getNumberInRange(
        title +
          "\n" +
          variants.map((variant, index) => `${index + 1}. ${variant}\n`).join(''),
        [1, variants.length],
      );
      return variants[answer - 1];
    }
  }

  close() {
    this.rl.close();
  }
}
