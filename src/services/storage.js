const PREFIX = 'arcadia:';

/**
 * Reads JSON from localStorage. `sanitize` turns anything (including
 * undefined or a wrong shape) into a valid value.
 */
export function loadState(key, sanitize) {
  try {
    const raw = globalThis.localStorage.getItem(PREFIX + key);
    return sanitize(raw === null ? undefined : JSON.parse(raw));
  } catch {
    return sanitize(undefined);
  }
}

/** Returns false when storage is unavailable or full. */
export function saveState(key, value) {
  try {
    globalThis.localStorage.setItem(PREFIX + key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export const isObject = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);
