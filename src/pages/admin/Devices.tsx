import { Plus } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import Badge, { Tone } from '../../components/panel/Badge';
import CsvButton from '../../components/panel/CsvButton';
import DataTable, { Column } from '../../components/panel/DataTable';
import { ConfirmModal } from '../../components/panel/Modal';
import { useNotice } from '../../components/panel/Notice';
import PanelPage from '../../components/panel/PanelPage';
import SearchBox from '../../components/panel/SearchBox';
import Pagination from '../../components/Pagination';
import { deviceImage, onDeviceImageError } from '../../data/deviceImages';
import { useLoad } from '../../hooks/useLoad';
import { usePagedList } from '../../hooks/usePagedList';
import { adminAPI } from '../../services/api';
import { CsvColumn } from '../../utils/csv';
import { errorText, shortDate, titleCase } from '../../utils/format';

export interface Device {
  _id: string;
  name: string;
  brand?: { _id: string; name: string } | null;
  category: string;
  image?: string;
  description?: string;
  storageOptions: string[];
  conditionOptions: string[];
  networkOptions: string[];
  status: string;
  createdAt: string;
}

export const DEVICE_STATUSES: Record<string, { label: string; tone: Tone }> = {
  active: { label: 'On the website', tone: 'green' },
  inactive: { label: 'Hidden', tone: 'grey' },
  discontinued: { label: 'Discontinued', tone: 'outline' },
};

const CSV: CsvColumn<Device>[] = [
  ['Name', (row) => row.name],
  ['Brand', (row) => row.brand?.name],
  ['Category', (row) => row.category],
  ['Storage', (row) => row.storageOptions],
  ['Conditions', (row) => row.conditionOptions],
  ['Networks', (row) => row.networkOptions],
  ['Status', (row) => DEVICE_STATUSES[row.status]?.label || row.status],
  ['Added', (row) => shortDate(row.createdAt)],
];

export default function Devices() {
  const notify = useNotice();
  const [brand, setBrand] = useState('all');
  const [category, setCategory] = useState('all');
  const [status, setStatus] = useState('all');
  const list = usePagedList<Device>({ load: adminAPI.devices.getAll, filters: { brand, category, status } });
  const { data: brands } = useLoad<{ _id: string; name: string }[]>(() => adminAPI.utilities.list('brands'));
  const { data: categories } = useLoad<{ _id: string; value: string; label: string }[]>(() => adminAPI.utilities.list('device-categories'));
  const [deleting, setDeleting] = useState<Device | null>(null);
  const [busy, setBusy] = useState(false);

  const run = async (work: () => Promise<unknown>, done: string) => {
    setBusy(true);
    try {
      await work();
      notify(done);
      setDeleting(null);
      await list.reload();
    } catch (error) {
      notify(errorText(error), 'error');
    } finally {
      setBusy(false);
    }
  };

  const columns: Column<Device>[] = [
    {
      heading: 'Device',
      render: (row) => (
        <span className="flex items-center gap-3">
          <span className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-xl bg-ink-100">
            <img src={deviceImage(row.image || '')} alt="" loading="lazy" onError={onDeviceImageError} className="h-full w-full object-contain" />
          </span>
          <span>
            <Link to={`/panel/devices/edit/${row._id}`} className="panel-link">
              {row.name}
            </Link>
            <span className="block text-xs text-ink-500">{row.brand?.name}</span>
          </span>
        </span>
      ),
    },
    { heading: 'Category', render: (row) => categories?.find(({ value }) => value === row.category)?.label || titleCase(row.category) },
    { heading: 'Storage', render: (row) => row.storageOptions.join(', ') },
    { heading: 'Networks', render: (row) => row.networkOptions.join(', ') },
    { heading: 'Status', render: (row) => <Badge tone={DEVICE_STATUSES[row.status]?.tone}>{DEVICE_STATUSES[row.status]?.label || row.status}</Badge> },
    {
      heading: 'Actions',
      render: (row) => (
        <span className="flex gap-3 whitespace-nowrap">
          <Link to={`/panel/devices/edit/${row._id}`} className="panel-link">
            Edit
          </Link>
          <button
            type="button"
            disabled={busy}
            onClick={() =>
              run(
                () => adminAPI.devices.update(row._id, { status: row.status === 'active' ? 'inactive' : 'active' }),
                row.status === 'active' ? `${row.name} is hidden` : `${row.name} is on the website`,
              )
            }
            className="font-semibold text-ink-600 hover:text-ink-1000"
          >
            {row.status === 'active' ? 'Hide' : 'Show'}
          </button>
          <button type="button" onClick={() => setDeleting(row)} className="font-semibold text-ink-600 hover:text-red-600">
            Delete
          </button>
        </span>
      ),
    },
  ];

  return (
    <PanelPage
      title="Devices"
      subtitle="What customers can sell"
      actions={
        <>
          <CsvButton name="devices" columns={CSV} load={list.loadAll} />
          <Link to="/panel/devices/add" className="panel-btn panel-btn-primary">
            <Plus aria-hidden="true" className="h-4 w-4" /> Add device
          </Link>
        </>
      }
    >
      <div className="flex flex-wrap gap-3">
        <SearchBox value={list.search} onChange={list.setSearch} placeholder="Search devices" />
        <select aria-label="Brand" value={brand} onChange={(event) => setBrand(event.target.value)} className="panel-input pr-8">
          <option value="all">Every brand</option>
          {brands?.map((option) => (
            <option key={option._id} value={option._id}>
              {option.name}
            </option>
          ))}
        </select>
        {categories && categories.length > 1 && (
          <select aria-label="Category" value={category} onChange={(event) => setCategory(event.target.value)} className="panel-input pr-8">
            <option value="all">Every category</option>
            {categories.map((option) => (
              <option key={option._id} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        )}
        <select aria-label="Status" value={status} onChange={(event) => setStatus(event.target.value)} className="panel-input pr-8">
          <option value="all">Every status</option>
          {Object.entries(DEVICE_STATUSES).map(([name, { label }]) => (
            <option key={name} value={name}>
              {label}
            </option>
          ))}
        </select>
      </div>
      <DataTable
        columns={columns}
        rows={list.items}
        rowKey={(row) => row._id}
        loading={list.loading}
        error={list.error}
        onRetry={list.reload}
        empty={list.search || brand !== 'all' || category !== 'all' || status !== 'all' ? 'No devices match.' : 'No devices yet.'}
      />
      <Pagination currentPage={list.page} totalPages={list.pages} totalItems={list.total} itemsPerPage={list.pageSize} onPageChange={list.setPage} />

      {deleting && (
        <ConfirmModal
          title={`Delete ${deleting.name}?`}
          confirmLabel="Delete device"
          danger
          busy={busy}
          onClose={() => setDeleting(null)}
          onConfirm={() => run(() => adminAPI.devices.delete(deleting._id), `${deleting.name} deleted`)}
        >
          It comes off the website for good, and its page stops working. Hide it instead if you might want it back.
        </ConfirmModal>
      )}
    </PanelPage>
  );
}
