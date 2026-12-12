import { useEffect, useRef } from 'react';

export function useKeyDown(handler, enabled = true) {
  const saved = useRef(handler);
  useEffect(() => {
    saved.current = handler;
  });
  useEffect(() => {
    if (!enabled) return undefined;
    const listener = (event) => {
      if (!event.ctrlKey && !event.metaKey && !event.altKey) saved.current(event);
    };
    window.addEventListener('keydown', listener);
    return () => window.removeEventListener('keydown', listener);
  }, [enabled]);
}
