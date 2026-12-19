import { Loader2 } from 'lucide-react';
import { FormEvent, ReactNode, useState } from 'react';
import Field from './Field';
import Modal from './Modal';

interface ReasonModalProps {
  title: string;
  label: string;
  confirmLabel: string;
  intro?: ReactNode;
  placeholder?: string;
  danger?: boolean;
  /** Resolves when done. A rejection keeps the window open. */
  onSubmit: (reason: string) => Promise<unknown>;
  onClose: () => void;
}

/** Asks for a short reason, then does something with it. */
export default function ReasonModal({ title, label, confirmLabel, intro, placeholder, danger, onSubmit, onClose }: ReasonModalProps) {
  const [reason, setReason] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (!reason.trim()) return;
    setBusy(true);
    try {
      await onSubmit(reason.trim());
    } catch {
      // the caller has said what went wrong
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal
      title={title}
      onClose={onClose}
      footer={
        <>
          <button type="button" onClick={onClose} className="panel-btn panel-btn-outline">
            Cancel
          </button>
          <button type="submit" form="reason-form" disabled={busy || !reason.trim()} className={`panel-btn ${danger ? 'panel-btn-danger' : 'panel-btn-primary'}`}>
            {busy && <Loader2 aria-hidden="true" className="h-4 w-4 animate-spin" />}
            {confirmLabel}
          </button>
        </>
      }
    >
      <form id="reason-form" onSubmit={submit} className="space-y-4">
        {intro && <div className="text-sm leading-relaxed text-ink-700">{intro}</div>}
        <Field label={label}>
          <textarea
            data-first
            rows={3}
            maxLength={500}
            value={reason}
            onChange={(event) => setReason(event.target.value)}
            placeholder={placeholder}
            className="panel-input w-full"
          />
        </Field>
      </form>
    </Modal>
  );
}
