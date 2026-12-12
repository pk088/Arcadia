import { pick, randomInt } from './random.js';

export function createQuestion(difficulty) {
  const operators = { easy: ['+', '-'], medium: ['+', '-', '×'], hard: ['+', '-', '×', '÷'] }[difficulty];
  const max = { easy: 20, medium: 50, hard: 120 }[difficulty];
  const factorMax = difficulty === 'hard' ? 15 : 10;
  const operator = pick(operators);
  let a = randomInt(1, max);
  let b = randomInt(1, max);
  let answer;
  if (operator === '+') answer = a + b;
  if (operator === '-') {
    if (b > a) [a, b] = [b, a];
    answer = a - b;
  }
  if (operator === '×') {
    a = randomInt(2, factorMax);
    b = randomInt(2, factorMax);
    answer = a * b;
  }
  if (operator === '÷') {
    b = randomInt(2, factorMax);
    answer = randomInt(2, factorMax);
    a = b * answer;
  }
  return { text: `${a} ${operator} ${b}`, answer };
}
