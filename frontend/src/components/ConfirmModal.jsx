import React, { useEffect } from 'react';
import { AlertTriangle, X } from 'lucide-react';
import './ConfirmModal.css';

const ConfirmModal = ({ isOpen, title, message, confirmText = 'Sil', cancelText = 'İptal', onConfirm, onCancel, variant = 'danger' }) => {
  // ESC tuşu ile kapat
  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e) => { if (e.key === 'Escape') onCancel(); };
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, [isOpen, onCancel]);

  if (!isOpen) return null;

  return (
    <div className="confirm-overlay" onClick={onCancel}>
      <div className="confirm-box" onClick={(e) => e.stopPropagation()}>
        <button className="confirm-close-btn" onClick={onCancel} title="Kapat">
          <X size={18} />
        </button>

        <div className={`confirm-icon-wrap ${variant}`}>
          <AlertTriangle size={28} />
        </div>

        <h3 className="confirm-title">{title || 'Emin misiniz?'}</h3>
        <p className="confirm-message">{message || 'Bu işlem geri alınamaz.'}</p>

        <div className="confirm-actions">
          <button className="confirm-btn-cancel" onClick={onCancel}>
            {cancelText}
          </button>
          <button className={`confirm-btn-confirm ${variant}`} onClick={onConfirm}>
            {confirmText}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ConfirmModal;
