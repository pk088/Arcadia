import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import Icon from '../components/common/Icon.jsx';

const ToastContext = createContext(null);

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const nextId = useRef(0);
  const region = useRef(null);
  const timers = useRef(new Set());

  // A popover sits in the top layer, so toasts stay visible above open dialogs.
  useEffect(() => {
    const element = region.current;
    if (!toasts.length || !element.showPopover) return;
    if (element.matches(':popover-open')) element.hidePopover();
    element.showPopover();
  }, [toasts]);

  useEffect(() => {
    const pending = timers.current;
    return () => pending.forEach(clearTimeout);
  }, []);

  const notify = useCallback((message, icon = 'Info') => {
    nextId.current += 1;
    const id = nextId.current;
    setToasts((list) => [...list.slice(-3), { id, message, icon }]);
    const timer = setTimeout(() => {
      timers.current.delete(timer);
      setToasts((list) => list.filter((toast) => toast.id !== id));
    }, 3500);
    timers.current.add(timer);
  }, []);

  return (
    <ToastContext.Provider value={notify}>
      {children}
      <div ref={region} popover="manual" className="toasts" role="status" aria-live="polite">
        {toasts.map((toast) => (
          <div key={toast.id} className="toast glass">
            <Icon name={toast.icon} size={18} />
            <span>{toast.message}</span>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export const useToast = () => useContext(ToastContext);
