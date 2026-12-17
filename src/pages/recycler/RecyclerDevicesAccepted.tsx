import { Loader2 } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import Pagination from '../../components/Pagination';
import CsvButton from '../../components/panel/CsvButton';
import Loading from '../../components/panel/Loading';
import { useNotice } from '../../components/panel/Notice';
import PanelPage from '../../components/panel/PanelPage';
import SearchBox from '../../components/panel/SearchBox';
import PhonePrices from '../../components/recycler/PhonePrices';
import { networksOf, Phone, priceKey } from '../../components/recycler/phones';
import { useLoad } from '../../hooks/useLoad';
import { usePages } from '../../hooks/usePages';
import { recyclerAPI } from '../../services/api';
import { ApiResult } from '../../services/apiTypes';
import { errorText } from '../../utils/format';

const PAGE_SIZE = 12;

type Switches = Record<string, boolean>;

interface Config {
  preferences: {
    enabledStorage?: Switches;
    enabledConditions?: Switches;
    enabledNetworks?: Switches;
    selectedDevices: { _id: string }[];
  };
  pricingByDevice: Record<string, { storage: string; network: string; condition: string; price: number }[]>;
}

interface Saved {
  phones: Phone[];
  accepted: Set<string>;
  /** Phone id, then priceKey. Prices of £0 are left out. */
  prices: Record<string, Record<string, string>>;
  options: Options;
}

interface Options {
  sizes: Switches;
  conditions: Switches;
  networks: Switches;
}

/** What has been changed on this page but not saved yet. */
interface Draft {
  accepted: Switches;
  prices: Record<string, Record<string, string>>;
  options: Options;
}

const NO_CHANGES: Draft = { accepted: {}, prices: {}, options: { sizes: {}, conditions: {}, networks: {} } };

/** Everything is loaded at once, so a search or a page change never loses a price that isn't saved yet. */
const loadPrices = async (): Promise<{ data: Saved }> => {
  const [phones, config] = (await Promise.all([recyclerAPI.devices.getAll({ limit: 2000 }), recyclerAPI.devices.getConfig()])) as [
    ApiResult<Phone[]>,
    ApiResult<Config>,
  ];
  const { preferences, pricingByDevice } = config.data!;
  return {
    data: {
      phones: phones.data || [],
      accepted: new Set(preferences.selectedDevices.map(({ _id }) => _id)),
      prices: Object.fromEntries(
        Object.entries(pricingByDevice).map(([id, rows]) => [
          id,
          Object.fromEntries(rows.filter(({ price }) => price > 0).map((row) => [priceKey(row.storage, row.network, row.condition), String(row.price)])),
        ]),
      ),
      options: {
        sizes: preferences.enabledStorage || {},
        conditions: preferences.enabledConditions || {},
        networks: preferences.enabledNetworks || {},
      },
    },
  };
};

const unique = (values: string[]) => [...new Set(values)];
const bytes = (size: string) => parseFloat(size) * (/tb/i.test(size) ? 1024 : 1);

const OPTION_GROUPS: { group: keyof Options; heading: string }[] = [
  { group: 'sizes', heading: 'Storage sizes' },
  { group: 'conditions', heading: 'Conditions' },
  { group: 'networks', heading: 'Networks' },
];

export default function RecyclerDevicesAccepted() {
  const notify = useNotice();
  const { data: saved, error, reload } = useLoad<Saved>(loadPrices);
  const [draft, setDraft] = useState(NO_CHANGES);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState('');
  const [search, setSearch] = useState('');
  const [brand, setBrand] = useState('all');
  const [openId, setOpenId] = useState('');

  const phones = useMemo(() => {
    const words = search.toLowerCase().split(/\s+/).filter(Boolean);
    return (saved?.phones || []).filter((phone) => {
      const name = `${phone.brand?.name || ''} ${phone.name}`.toLowerCase();
      return (brand === 'all' || phone.brand?._id === brand) && words.every((word) => name.includes(word));
    });
  }, [saved, search, brand]);
  const { rows, page, pages, setPage } = usePages(phones, PAGE_SIZE, `${brand} ${search}`);

  const isAccepted = (id: string) => draft.accepted[id] ?? Boolean(saved?.accepted.has(id));
  const priceOf = (id: string, key: string) => draft.prices[id]?.[key] ?? saved?.prices[id]?.[key] ?? '';
  const isOn = (group: keyof Options, name: string) => draft.options[group][name] ?? saved?.options[group][name] ?? true;

  const changedPrices = (id: string) => Object.entries(draft.prices[id] || {}).some(([key, price]) => Number(price) !== Number(saved?.prices[id]?.[key] || 0));
  const changed = (saved?.phones || []).filter(
    ({ _id }) => isAccepted(_id) !== saved!.accepted.has(_id) || (isAccepted(_id) && changedPrices(_id)),
  );
  const changedOptions = OPTION_GROUPS.some(({ group }) =>
    Object.entries(draft.options[group]).some(([name, on]) => on !== (saved?.options[group][name] ?? true)),
  );
  const unsaved = changed.length > 0 || changedOptions;

  useEffect(() => {
    if (!unsaved) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [unsaved]);

  if (!saved || error) {
    return (
      <PanelPage title="Devices We Accept">
        <Loading error={error} onRetry={reload} />
      </PanelPage>
    );
  }

  const brands = [...new Map(saved.phones.flatMap(({ brand: item }) => (item ? [[item._id, item.name] as const] : [])))].sort((a, b) => a[1].localeCompare(b[1]));
  const options: Record<keyof Options, string[]> = {
    sizes: unique(saved.phones.flatMap((phone) => phone.storageOptions || [])).sort((a, b) => bytes(a) - bytes(b)),
    conditions: unique(saved.phones.flatMap((phone) => phone.conditionOptions || [])),
    networks: unique(saved.phones.flatMap(networksOf)),
  };
  const acceptedCount = saved.phones.filter(({ _id }) => isAccepted(_id)).length;

  const accept = (ids: string[], on: boolean) =>
    setDraft({ ...draft, accepted: { ...draft.accepted, ...Object.fromEntries(ids.map((id) => [id, on])) } });

  const save = async () => {
    setSaving(true);
    setSaveError('');
    try {
      await recyclerAPI.devices.saveConfig({
        devicePricing: changed
          .filter(({ _id }) => isAccepted(_id))
          .map((phone) => ({
            deviceId: phone._id,
            pricing: (phone.storageOptions || []).flatMap((storage) =>
              networksOf(phone).flatMap((network) =>
                (phone.conditionOptions || []).map((condition) => ({
                  storage,
                  network,
                  condition,
                  price: Number(priceOf(phone._id, priceKey(storage, network, condition))) || 0,
                })),
              ),
            ),
          })),
        removedDevices: changed.filter(({ _id }) => !isAccepted(_id)).map(({ _id }) => _id),
        enabledStorage: { ...saved.options.sizes, ...draft.options.sizes },
        enabledConditions: { ...saved.options.conditions, ...draft.options.conditions },
        enabledNetworks: { ...saved.options.networks, ...draft.options.networks },
      });
      await reload();
      setDraft(NO_CHANGES);
      notify('Your prices are saved');
    } catch (failure) {
      setSaveError(errorText(failure, 'We couldn’t save your prices. Please try again.'));
    } finally {
      setSaving(false);
    }
  };

  const priceRows = () =>
    saved.phones
      .filter(({ _id }) => saved.accepted.has(_id))
      .flatMap((phone) =>
        (phone.storageOptions || []).flatMap((storage) =>
          networksOf(phone).flatMap((network) =>
            (phone.conditionOptions || []).map((condition) => ({
              brand: phone.brand?.name || '',
              phone: phone.name,
              storage,
              network,
              condition,
              price: saved.prices[phone._id]?.[priceKey(storage, network, condition)] || '',
            })),
          ),
        ),
      );

  const filtered = brand !== 'all' || Boolean(search.trim());
  const ids = phones.map(({ _id }) => _id);

  return (
    <PanelPage
      title="Devices We Accept"
      subtitle={`You buy ${acceptedCount} of the ${saved.phones.length} phones on the site`}
      actions={
        <CsvButton
          name="prices"
          columns={[
            ['Brand', (row) => row.brand],
            ['Phone', (row) => row.phone],
            ['Storage', (row) => row.storage],
            ['Network', (row) => row.network],
            ['Condition', (row) => row.condition],
            ['Price (£)', (row) => row.price],
          ]}
          load={priceRows}
        />
      }
    >
      <fieldset disabled={saving} className="min-w-0 space-y-6">
        <details className="card group">
          <summary className="cursor-pointer px-5 py-4 font-semibold text-ink-1000">Sizes, conditions and networks you buy</summary>
          <div className="space-y-5 border-t border-ink-200 p-5">
            <p className="text-sm text-ink-600">Switch off anything you never buy. Its prices are kept, but customers won’t see them.</p>
            {OPTION_GROUPS.map(({ group, heading }) => (
              <div key={group}>
                <p className="mb-2 text-sm font-semibold text-ink-1000">{heading}</p>
                <div className="flex flex-wrap gap-2">
                  {options[group].map((name) => {
                    const on = isOn(group, name);
                    return (
                      <button
                        key={name}
                        type="button"
                        aria-pressed={on}
                        onClick={() => setDraft({ ...draft, options: { ...draft.options, [group]: { ...draft.options[group], [name]: !on } } })}
                        className={`pill ${on ? 'pill-on' : 'pill-off'}`}
                      >
                        {name}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </details>

        <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
          <SearchBox value={search} onChange={setSearch} placeholder="Search phones" />
          <select aria-label="Brand" value={brand} onChange={(event) => setBrand(event.target.value)} className="panel-input">
            <option value="all">All brands</option>
            {brands.map(([id, name]) => (
              <option key={id} value={id}>
                {name}
              </option>
            ))}
          </select>
          <div className="flex flex-wrap gap-3">
            <button type="button" onClick={() => accept(ids, true)} disabled={ids.length === 0 || ids.every(isAccepted)} className="panel-btn panel-btn-outline">
              {filtered ? `Buy these ${ids.length}` : 'Buy all phones'}
            </button>
            <button type="button" onClick={() => accept(ids, false)} disabled={!ids.some(isAccepted)} className="panel-btn panel-btn-outline">
              {filtered ? `Stop buying these ${ids.length}` : 'Stop buying all'}
            </button>
          </div>
        </div>

        {rows.length > 0 ? (
          <ul className="space-y-3">
            {rows.map((phone) => (
              <PhonePrices
                key={phone._id}
                phone={phone}
                accepted={isAccepted(phone._id)}
                onAccept={(on) => {
                  accept([phone._id], on);
                  if (on) setOpenId(phone._id);
                }}
                open={openId === phone._id}
                onOpen={() => setOpenId(openId === phone._id ? '' : phone._id)}
                sizes={(phone.storageOptions || []).filter((name) => isOn('sizes', name))}
                conditions={(phone.conditionOptions || []).filter((name) => isOn('conditions', name))}
                networks={networksOf(phone).filter((name) => isOn('networks', name))}
                priceOf={(key) => priceOf(phone._id, key)}
                onPrice={(key, price) =>
                  setDraft({ ...draft, prices: { ...draft.prices, [phone._id]: { ...draft.prices[phone._id], [key]: price } } })
                }
              />
            ))}
          </ul>
        ) : (
          <p className="card px-6 py-14 text-center text-ink-600">No phones match your search</p>
        )}
        <Pagination currentPage={page} totalPages={pages} totalItems={phones.length} itemsPerPage={PAGE_SIZE} onPageChange={setPage} />
      </fieldset>

      {unsaved && (
        <div className="sticky bottom-4 z-30 flex flex-wrap items-center gap-3 rounded-2xl border border-brand bg-white p-4 shadow-lift">
          <div className="min-w-0 flex-1 basis-40 text-sm">
            <p className="font-semibold text-ink-1000">
              {changed.length > 0 ? `${changed.length} ${changed.length === 1 ? 'phone' : 'phones'} changed` : 'Settings changed'}, not saved yet
            </p>
            {saveError && (
              <p role="alert" className="mt-0.5 font-medium text-red-600">
                {saveError}
              </p>
            )}
          </div>
          <div className="flex gap-2">
            <button type="button" onClick={() => setDraft(NO_CHANGES)} disabled={saving} className="panel-btn panel-btn-outline">
              Undo
            </button>
            <button type="button" onClick={save} disabled={saving} className="panel-btn panel-btn-primary">
              {saving && <Loader2 aria-hidden="true" className="h-4 w-4 animate-spin" />}
              Save prices
            </button>
          </div>
        </div>
      )}
    </PanelPage>
  );
}
