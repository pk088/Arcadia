import { useEffect, useRef } from 'react';
import Icon from './Icon.jsx';

/** Native <dialog> provides focus trapping and Escape handling. */
export default function Modal({ title, onClose, children }) {
  const ref = useRef(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog.open) dialog.showModal();
    return () => dialog.close();
  }, []);

  return (
    <dialog
      ref={ref}
      className="modal glass"
      aria-label={title}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
    >
      <button type="button" className="icon-btn modal-close" onClick={onClose} aria-label="Close">
        <Icon name="X" />
      </button>
      <h2>{title}</h2>
      {children}
    </dialog>
  );
}
