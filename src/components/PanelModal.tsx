import { ReactNode, useEffect } from 'react';

interface PanelModalProps {
  title: string;
  onClose: () => void;
  children: ReactNode;
  /** Buttons shown bottom right, after Close/Cancel. */
  actions?: ReactNode;
  closeLabel?: string;
  closeDisabled?: boolean;
}

/** Plain dialog used across the panels: title, content, buttons. */
export default function PanelModal({ title, onClose, children, actions, closeLabel = 'Cancel', closeDisabled }: PanelModalProps) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && !closeDisabled && onClose();
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onClose, closeDisabled]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-white/10 bg-night-900 p-6"
      >
        <h2 className="font-display text-xl font-bold text-white">{title}</h2>
        <div className="mt-5 space-y-5">{children}</div>
        <div className="mt-7 flex justify-end gap-3">
          <button type="button" onClick={onClose} disabled={closeDisabled} className="btn-outline !px-5 !py-2">
            {closeLabel}
          </button>
          {actions}
        </div>
      </div>
    </div>
  );
}
