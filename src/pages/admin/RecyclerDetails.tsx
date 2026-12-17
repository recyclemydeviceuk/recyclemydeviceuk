import { Loader2 } from 'lucide-react';
import { FormEvent, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import Badge from '../../components/panel/Badge';
import Facts from '../../components/panel/Facts';
import Field from '../../components/panel/Field';
import Loading from '../../components/panel/Loading';
import Modal, { ConfirmModal } from '../../components/panel/Modal';
import { useNotice } from '../../components/panel/Notice';
import PanelPage from '../../components/panel/PanelPage';
import { useLoad } from '../../hooks/useLoad';
import { adminAPI } from '../../services/api';
import { dateTime, errorText, titleCase } from '../../utils/format';
import { RecyclerApplication, recyclerTone, webAddress } from './RecyclerManagement';

/** One company's application to buy phones on the website. */
export default function RecyclerDetails() {
  const { id = '' } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const notify = useNotice();
  const { data: application, error, reload } = useLoad<RecyclerApplication>(() => adminAPI.recyclerApplications.getById(id), id);
  const [asking, setAsking] = useState<'' | 'approve' | 'reject' | 'delete'>('');
  const [reason, setReason] = useState('');
  const [busy, setBusy] = useState(false);

  const back = { to: '/panel/recyclers', label: 'All recyclers' };
  if (!application) {
    return (
      <PanelPage title="Application" back={back}>
        <Loading error={error} onRetry={reload} />
      </PanelPage>
    );
  }

  const run = async (work: () => Promise<unknown>, done: string, leave = false) => {
    setBusy(true);
    try {
      await work();
      notify(done);
      setAsking('');
      if (leave) navigate('/panel/recyclers');
      else await reload();
    } catch (failure) {
      notify(errorText(failure), 'error');
    } finally {
      setBusy(false);
    }
  };

  const reject = (event: FormEvent) => {
    event.preventDefault();
    run(() => adminAPI.recyclerApplications.reject(id, reason.trim()), 'Application rejected');
  };

  const { companyName, email, phone, website, status } = application;
  const waiting = status === 'pending';

  return (
    <PanelPage
      title={companyName}
      subtitle={`Applied ${dateTime(application.createdAt)}`}
      back={back}
      actions={<Badge tone={recyclerTone(status)}>{titleCase(status)}</Badge>}
    >
      <section className="card p-5 sm:p-6">
        <Facts
          items={[
            ['Contact', application.name],
            ['Phone number', <a href={`tel:${phone}`} className="panel-link">{phone}</a>],
            [
              'Email',
              <span className="flex flex-wrap items-center gap-2">
                <a href={`mailto:${email}`} className="panel-link">
                  {email}
                </a>
                {application.emailVerified ? <Badge tone="green">Checked with a code</Badge> : <Badge>Not checked</Badge>}
              </span>,
            ],
            [
              'Website',
              website && (
                <a href={webAddress(website)} target="_blank" rel="noopener noreferrer" className="panel-link">
                  {website}
                </a>
              ),
            ],
            ['Answered', application.processedAt && dateTime(application.processedAt)],
            ['Reason for rejecting', application.rejectionReason],
          ]}
        />
        {application.businessDescription && (
          <div className="mt-6 border-t border-ink-200 pt-5">
            <h2 className="text-sm font-bold text-ink-1000">About the business</h2>
            <p className="mt-2 whitespace-pre-line break-words text-sm leading-relaxed text-ink-700">{application.businessDescription}</p>
          </div>
        )}
      </section>

      <div className="flex flex-wrap gap-2">
        {waiting && (
          <>
            <button type="button" onClick={() => setAsking('approve')} className="panel-btn panel-btn-primary">
              Approve
            </button>
            <button type="button" onClick={() => setAsking('reject')} className="panel-btn panel-btn-outline">
              Reject
            </button>
          </>
        )}
        {status !== 'approved' && (
          <button type="button" onClick={() => setAsking('delete')} className="panel-btn panel-btn-outline">
            Delete
          </button>
        )}
      </div>

      {asking === 'approve' && (
        <ConfirmModal
          title={`Approve ${companyName}?`}
          confirmLabel="Approve"
          busy={busy}
          onClose={() => setAsking('')}
          onConfirm={() => run(() => adminAPI.recyclerApplications.approve(id), `${companyName} is approved`)}
        >
          It can sign in to the recycler portal with {email} and set its prices. We email to let it know.
        </ConfirmModal>
      )}
      {asking === 'delete' && (
        <ConfirmModal
          title={`Delete ${companyName}’s application?`}
          confirmLabel="Delete"
          danger
          busy={busy}
          onClose={() => setAsking('')}
          onConfirm={() => run(() => adminAPI.recyclerApplications.delete(id), 'Application deleted', true)}
        >
          This can’t be undone.
        </ConfirmModal>
      )}
      {asking === 'reject' && (
        <Modal
          title={`Reject ${companyName}?`}
          onClose={() => setAsking('')}
          footer={
            <>
              <button type="button" onClick={() => setAsking('')} className="panel-btn panel-btn-outline">
                Cancel
              </button>
              <button type="submit" form="reject-application" disabled={busy} className="panel-btn panel-btn-danger">
                {busy && <Loader2 aria-hidden="true" className="h-4 w-4 animate-spin" />}
                Reject
              </button>
            </>
          }
        >
          <form id="reject-application" onSubmit={reject}>
            <Field label="Reason" hint={`We email this to ${email}.`}>
              <textarea value={reason} onChange={(event) => setReason(event.target.value)} required rows={4} maxLength={1000} className="panel-input w-full" />
            </Field>
          </form>
        </Modal>
      )}
    </PanelPage>
  );
}
