import { ChevronDown } from 'lucide-react';
import { useState } from 'react';
import { UNLOCKED } from '../../seo/prices';
import Badge from '../panel/Badge';
import { Phone, priceKey } from './phones';
import Switch from './Switch';

interface PhonePricesProps {
  phone: Phone;
  accepted: boolean;
  onAccept: (accepted: boolean) => void;
  open: boolean;
  onOpen: () => void;
  /** Only the sizes, conditions and networks that are switched on. */
  sizes: string[];
  conditions: string[];
  networks: string[];
  priceOf: (key: string) => string;
  onPrice: (key: string, price: string) => void;
}

/** One phone: a switch for whether the recycler buys it and, when opened, a price for each size and condition. */
export default function PhonePrices({ phone, accepted, onAccept, open, onOpen, sizes, conditions, networks, priceOf, onPrice }: PhonePricesProps) {
  const [chosen, setChosen] = useState(networks[0]);
  const network = networks.includes(chosen) ? chosen : networks[0];
  // A locked phone gets the unlocked price until it has one of its own
  const usesUnlocked = network !== UNLOCKED && networks.includes(UNLOCKED);
  const priced = networks.some((name) => sizes.some((size) => conditions.some((condition) => Number(priceOf(priceKey(size, name, condition))) > 0)));

  return (
    <li className="card">
      <div className="flex items-center gap-3 p-4 sm:gap-4">
        <Switch on={accepted} onChange={onAccept} label={`We buy the ${phone.name}`} />
        {phone.image && <img src={phone.image} alt="" loading="lazy" className="hidden h-12 w-12 flex-shrink-0 object-contain sm:block" />}
        <div className="min-w-0 flex-1">
          <p className="font-semibold text-ink-1000">{phone.name}</p>
          <p className="text-xs text-ink-500">{[phone.brand?.name, phone.storageOptions?.join(', ')].filter(Boolean).join(' · ')}</p>
          {accepted && !priced && (
            <span className="mt-1.5 block">
              <Badge tone="outline">No prices yet</Badge>
            </span>
          )}
        </div>
        {accepted && (
          <button type="button" onClick={onOpen} aria-expanded={open} className="panel-btn panel-btn-outline">
            Prices
            <ChevronDown aria-hidden="true" className={`h-4 w-4 transition-transform ${open ? 'rotate-180' : ''}`} />
          </button>
        )}
      </div>

      {accepted && open && (
        <div className="border-t border-ink-200 p-4">
          {networks.length > 1 && (
            <div className="mb-4 flex flex-wrap gap-2">
              {networks.map((name) => (
                <button key={name} type="button" aria-pressed={name === network} onClick={() => setChosen(name)} className={`pill ${name === network ? 'pill-on' : 'pill-off'}`}>
                  {name}
                </button>
              ))}
            </div>
          )}
          {network && sizes.length > 0 && conditions.length > 0 ? (
            <div className="divide-y divide-ink-200">
              {sizes.map((size) => (
                <div key={size} className="grid gap-x-4 gap-y-2 py-3 first:pt-0 last:pb-0 sm:grid-cols-[4.5rem_1fr] sm:items-end">
                  <p className="text-sm font-semibold text-ink-1000 sm:pb-2.5">{size}</p>
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                    {conditions.map((condition) => {
                      const key = priceKey(size, network, condition);
                      return (
                        <label key={condition}>
                          <span className="mb-1 block text-xs text-ink-600">{condition}</span>
                          <span className="relative block">
                            <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm text-ink-500">£</span>
                            <input
                              type="text"
                              inputMode="decimal"
                              aria-label={`${phone.name}, ${network}, ${size}, ${condition}, price in pounds`}
                              value={priceOf(key)}
                              placeholder={usesUnlocked ? priceOf(priceKey(size, UNLOCKED, condition)) : undefined}
                              onChange={(event) => /^\d*\.?\d{0,2}$/.test(event.target.value) && onPrice(key, event.target.value)}
                              className="panel-input w-full pl-7"
                            />
                          </span>
                        </label>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-ink-600">You’ve switched off every size, condition or network of this phone in the settings above.</p>
          )}
          <p className="mt-4 text-xs text-ink-500">
            {usesUnlocked
              ? `Leave a price empty to pay your Unlocked price. If you don’t buy ${network} phones, switch ${network} off in the settings above.`
              : 'Leave a price empty if you don’t buy that one. Customers won’t see it.'}
          </p>
        </div>
      )}
    </li>
  );
}
