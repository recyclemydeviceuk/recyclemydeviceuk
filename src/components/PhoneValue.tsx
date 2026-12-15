import { Link } from 'react-router-dom';
import { shortName, withArticle } from '../seo/phones';
import { bestPrice, CONDITION_MEANING, CONDITIONS, pounds, PriceList } from '../seo/prices';
import { CatalogueDevice } from '../services/catalogue';
import { Faq } from './FaqList';

/** "A 256GB iPhone 15 in good condition is worth up to £310 today..." written from the real prices. */
export function phoneValueText(device: CatalogueDevice, list: PriceList): string[] {
  const name = shortName(device.name);
  const storages = device.storageOptions || [];
  const [smallest] = storages;
  const largest = storages[storages.length - 1];
  const good = bestPrice(list, smallest, 'Good');
  const poor = bestPrice(list, smallest, 'Poor');
  const excellent = bestPrice(list, smallest, 'Excellent');
  const text: string[] = [];

  if (good && poor && excellent) {
    const kept = Math.round((poor.price / excellent.price) * 100);
    text.push(
      `The best offer today for a ${smallest} ${name} in good condition is ${pounds(good.price)}. In excellent condition it rises to ${pounds(excellent.price)}, and a tired one in poor condition still fetches ${pounds(poor.price)}, which is ${kept}% of the top price.`,
    );
  }

  const bigGood = largest !== smallest ? bestPrice(list, largest, 'Good') : null;
  if (good && bigGood && bigGood.price > good.price) {
    text.push(
      `Storage matters too. Going from ${smallest} to ${largest} adds ${pounds(bigGood.price - good.price)} in good condition, so check Settings before you pick an option.`,
    );
  }

  if (list.length > 1 && smallest) {
    const winners = CONDITIONS.map((condition) => ({ condition, best: bestPrice(list, smallest, condition) })).filter(
      (entry) => entry.best,
    );
    const names = [...new Set(winners.map((entry) => entry.best?.recycler.name))];
    if (names.length === 1) {
      text.push(`${names[0]} currently pays the most for the ${smallest} model in every condition.`);
    } else if (names.length > 1) {
      const parts = names.map((recycler) => {
        const conditions = winners
          .filter((entry) => entry.best?.recycler.name === recycler)
          .map((entry) => entry.condition.toLowerCase());
        return `${recycler} for ${conditions.join(', ').replace(/, ([^,]+)$/, ' and $1')}`;
      });
      text.push(`The highest payer changes with condition. For the ${smallest} model it’s ${parts.join(', and ')}.`);
    }
  }
  return text;
}

export function phoneFaqs(device: CatalogueDevice, list: PriceList): Faq[] {
  const name = shortName(device.name);
  const apple = device.brand?.name === 'Apple';
  const [smallest] = device.storageOptions || [];
  const poor = bestPrice(list, smallest, 'Poor');

  return [
    {
      question: `Can I sell ${withArticle(name)} with a cracked screen?`,
      answer: `Yes. Choose Poor as the condition${poor ? `, which pays up to ${pounds(poor.price)} for the ${smallest} model today` : ''}. The recycler checks the phone when it arrives. If the damage is worse than you described they may offer a lower price, and you can say no and ask for it back.`,
    },
    {
      question: `How do I check how much storage my ${name} has?`,
      answer: apple
        ? 'Open Settings, then General, then About, and look for Capacity.'
        : 'Open Settings, then Battery and device care, then Storage. The total is shown at the top.',
    },
    {
      question: `What should I do before I post my ${name}?`,
      answer: apple
        ? 'Back it up, sign out of your Apple Account so Find My turns off, erase all content and settings, then take out the SIM if it has one.'
        : 'Back it up, remove your Google and Samsung accounts, run a factory data reset, then take out the SIM and any memory card.',
    },
    {
      question: 'When will I get paid?',
      answer: 'Most sellers are paid by bank transfer within 1 to 3 working days of their phone arriving and being checked.',
    },
  ];
}

/** Best price for every storage size and condition, with a plain-English summary. */
export default function PhoneValue({ device, list }: { device: CatalogueDevice; list: PriceList }) {
  const storages = (device.storageOptions || []).filter((storage) => bestPrice(list, storage, 'Good'));
  if (storages.length === 0) return null;
  const guide =
    device.brand?.name === 'Apple'
      ? { to: '/guides/wipe-iphone-before-selling', label: 'How to wipe your iPhone' }
      : { to: '/guides/wipe-samsung-galaxy-before-selling', label: 'How to wipe your Galaxy' };

  return (
    <section className="mt-16 sm:mt-24" aria-labelledby="phone-value">
      <div className="grid gap-8 lg:grid-cols-[1fr,1.25fr] lg:gap-16">
        <div>
          <h2 id="phone-value" className="section-title">
            How much is {withArticle(shortName(device.name))} worth?
          </h2>
          <div className="mt-4 space-y-4 leading-relaxed text-ink-600">
            {phoneValueText(device, list).map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
          <div className="mt-6 flex flex-wrap gap-x-6 gap-y-3 text-sm">
            <Link to="/guides/check-phone-condition" className="link-underline">
              Work out the condition
            </Link>
            <Link to={guide.to} className="link-underline">
              {guide.label}
            </Link>
          </div>
        </div>

        <div className="self-start overflow-x-auto rounded-3xl border border-ink-200">
          <table className="w-full min-w-[460px] text-left">
            <caption className="sr-only">Best price today for each storage size and condition</caption>
            <thead>
              <tr className="border-b border-ink-200 bg-ink-100 text-sm text-ink-1000">
                <th scope="col" className="px-5 py-4 font-semibold">
                  Condition
                </th>
                {storages.map((storage) => (
                  <th key={storage} scope="col" className="px-3 py-4 text-right font-semibold last:pr-5">
                    {storage}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {CONDITIONS.map((condition) => (
                <tr key={condition} className="border-b border-ink-200 last:border-0">
                  <th scope="row" className="px-5 py-4 font-normal">
                    <span className="block font-bold text-ink-1000">{condition}</span>
                    <span className="block text-xs text-ink-500">{CONDITION_MEANING[condition]}</span>
                  </th>
                  {storages.map((storage) => {
                    const best = bestPrice(list, storage, condition);
                    return (
                      <td key={storage} className="px-3 py-4 text-right text-lg font-bold text-ink-1000 last:pr-5">
                        {best ? pounds(best.price) : '–'}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
