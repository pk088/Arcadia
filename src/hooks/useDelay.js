import { useEffect, useRef } from 'react';

/**
 * Runs `callback` once after `delay` ms. Pass null to cancel (e.g. while paused).
 * Change `resetKey` to schedule it again with the same delay.
 */
export function useDelay(callback, delay, resetKey) {
  const saved = useRef(callback);
  useEffect(() => {
    saved.current = callback;
  });
  useEffect(() => {
    if (delay === null) return undefined;
    const id = setTimeout(() => saved.current(), delay);
    return () => clearTimeout(id);
  }, [delay, resetKey]);
}
