/** Guards for saved games, which come from storage and may be damaged. */
export const isList = (value, length, test) => Array.isArray(value) && value.length === length && value.every(test);
export const isIntBetween = (value, min, max) => Number.isInteger(value) && value >= min && value <= max;
