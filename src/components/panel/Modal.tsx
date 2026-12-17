import { Loader2, X } from 'lucide-react';
import { FormEvent, ReactNode, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';

interface ModalProps {
  title: string;
  onClose: () => void;
  children: ReactNode;
  /** Buttons along the bottom. */
  footer?: ReactNode;
  wide?: boolean;
}

export default function Modal({ title, onClose, children, footer, wide }: ModalProps) {
  const box = useRef<HTMLDivElement>(null);
  const close = useRef(onClose);
  close.current = onClose;

  useEffect(() => {
    const before = document.activeElement as HTMLElement | null;
    // An input inside can ask for the focus with data-first
    (box.current?.querySelector<HTMLElement>('[data-first]') || box.current)?.focus();
    const onKey = (event: KeyboardEvent) => event.key === 'Escape' && close.current();
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
      before?.focus?.();
    };
  }, []);

  // Drawn at the end of the page, so nothing around it can shift or clip it
  return createPortal(
    <div
      className="fixed inset-0 z-[60] flex items-end justify-center bg-ink-1000/50 sm:items-center sm:p-6"
      onMouseDown={(event) => event.target === event.currentTarget && onClose()}
    >
      <div
        ref={box}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        tabIndex={-1}
        className={`flex max-h-[92vh] w-full flex-col rounded-t-3xl bg-white shadow-lift focus:outline-none sm:rounded-3xl ${wide ? 'sm:max-w-3xl' : 'sm:max-w-lg'}`}
      >
        <div className="flex items-center justify-between gap-4 border-b border-ink-200 px-5 py-4 sm:px-6">
          <h2 className="text-lg font-bold text-ink-1000">{title}</h2>
          <button type="button" onClick={onClose} aria-label="Close" className="rounded-lg p-1.5 text-ink-500 hover:bg-ink-100 hover:text-ink-1000">
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="overflow-y-auto px-5 py-5 sm:px-6">{children}</div>
        {footer && <div className="flex flex-wrap justify-end gap-2 border-t border-ink-200 px-5 py-4 sm:px-6">{footer}</div>}
      </div>
    </div>,
    document.body,
  );
}

interface ConfirmProps {
  title: string;
  children: ReactNode;
  confirmLabel: string;
  danger?: boolean;
  busy?: boolean;
  onConfirm: () => void;
  onClose: () => void;
}

/** Asks before something that is hard to undo. */
export function ConfirmModal({ title, children, confirmLabel, danger, busy, onConfirm, onClose }: ConfirmProps) {
  const submit = (event: FormEvent) => {
    event.preventDefault();
    onConfirm();
  };
  return (
    <Modal
      title={title}
      onClose={onClose}
      footer={
        <form onSubmit={submit} className="contents">
          <button type="button" onClick={onClose} className="panel-btn panel-btn-outline">
            Cancel
          </button>
          <button type="submit" disabled={busy} className={`panel-btn ${danger ? 'panel-btn-danger' : 'panel-btn-primary'}`}>
            {busy && <Loader2 aria-hidden="true" className="h-4 w-4 animate-spin" />}
            {confirmLabel}
          </button>
        </form>
      }
    >
      <div className="text-sm leading-relaxed text-ink-700">{children}</div>
    </Modal>
  );
}
