import {useEffect, useId, useRef} from 'react';

export default function Modal({
  title,
  children,
  onClose,
  actions,
  className = '',
}) {
  const dialog = useRef(null);
  const titleId = useId();

  useEffect(() => {
    const element = dialog.current;
    element.showModal();
    return () => element.close();
  }, []);

  return (
    <dialog
      ref={dialog}
      className={`modal ${className}`}
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
    >
      <button
        className="modal-close"
        aria-label="Закрыть окно"
        onClick={onClose}
      >
        ×
      </button>
      <h2 id={titleId}>{title}</h2>
      {children}
      {actions === undefined ? (
        <button className="button" autoFocus onClick={onClose}>
          Понятно
        </button>
      ) : (
        <div className="modal-actions">{actions}</div>
      )}
    </dialog>
  );
}
