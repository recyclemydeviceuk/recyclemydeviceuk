import { Download, Loader2 } from 'lucide-react';
import { useState } from 'react';
import { CsvColumn, downloadCsv } from '../../utils/csv';
import { useNotice } from './Notice';
import { errorText } from '../../utils/format';

interface CsvButtonProps<T> {
  /** Start of the file name, for example "orders" */
  name: string;
  columns: CsvColumn<T>[];
  /** Gets every row to save, not only the page on screen. */
  load: () => Promise<T[]> | T[];
  label?: string;
}

export default function CsvButton<T>({ name, columns, load, label = 'Download CSV' }: CsvButtonProps<T>) {
  const [busy, setBusy] = useState(false);
  const notify = useNotice();

  const download = async () => {
    setBusy(true);
    try {
      const rows = await load();
      if (rows.length === 0) return notify('There’s nothing to download yet', 'error');
      downloadCsv(name, columns, rows);
    } catch (error) {
      notify(errorText(error, 'We couldn’t make the file. Please try again.'), 'error');
    } finally {
      setBusy(false);
    }
  };

  return (
    <button type="button" onClick={download} disabled={busy} className="panel-btn panel-btn-outline">
      {busy ? <Loader2 aria-hidden="true" className="h-4 w-4 animate-spin" /> : <Download aria-hidden="true" className="h-4 w-4" />}
      {label}
    </button>
  );
}
