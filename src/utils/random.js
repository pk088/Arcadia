export const randomInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;

export const pick = (list) => list[randomInt(0, list.length - 1)];

/** Fisher–Yates; returns a new array. */
export function shuffle(list) {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = randomInt(0, i);
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}
