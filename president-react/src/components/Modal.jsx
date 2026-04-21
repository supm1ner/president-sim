export function Modal({ children, onClose, width = 480 }) {
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" style={{ maxWidth: width }} onClick={e => e.stopPropagation()}>
        {children}
      </div>
    </div>
  );
}

export function ModalHeader({ title, onClose }) {
  return (
    <div className="modal-header">
      <span className="modal-title">{title}</span>
      {onClose && <button className="modal-close-btn" onClick={onClose}>✕</button>}
    </div>
  );
}
