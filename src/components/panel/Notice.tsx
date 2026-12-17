import { AlertCircle, CheckCircle2, X } from 'lucide-react';
import { createContext, ReactNode, useCallback, useContext, useEffect, useState } from 'react';

type Tone = 'success' | 'error';
type Notify = (message: string, tone?: Tone) => void;

const NoticeContext = createContext<Notify>(() => undefined);

/** Shows a short message in the corner: notify('Saved') or notify('That didn’t work', 'error') */
export const useNotice = () => useContext(NoticeContext);

export function NoticeProvider({ children }: { children: ReactNode }) {
  const [notice, setNotice] = useState<{ message: string; tone: Tone; id: number } | null>(null);
  const notify = useCallback<Notify>((message, tone = 'success') => setNotice({ message, tone, id: Date.now() }), []);

  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(null), notice.tone === 'error' ? 8000 : 4000);
    return () => clearTimeout(timer);
  }, [notice]);

  const Icon = notice?.tone === 'error' ? AlertCircle : CheckCircle2;

  return (
    <NoticeContext.Provider value={notify}>
      {children}
      <div aria-live="polite" className="pointer-events-none fixed inset-x-4 bottom-4 z-[70] flex justify-end sm:inset-x-6 sm:bottom-6">
        {notice && (
          <div
            key={notice.id}
            role={notice.tone === 'error' ? 'alert' : 'status'}
            className={`animate-slide-in pointer-events-auto flex max-w-md items-start gap-3 rounded-2xl border bg-white px-4 py-3 shadow-lift ${
              notice.tone === 'error' ? 'border-red-200' : 'border-brand'
            }`}
          >
            <Icon aria-hidden="true" className={`mt-0.5 h-5 w-5 flex-shrink-0 ${notice.tone === 'error' ? 'text-red-600' : 'text-brand'}`} />
            <p className="text-sm font-medium text-ink-1000">{notice.message}</p>
            <button type="button" onClick={() => setNotice(null)} aria-label="Close" className="-mr-1 rounded-lg p-0.5 text-ink-500 hover:text-ink-1000">
              <X className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>
    </NoticeContext.Provider>
  );
}
