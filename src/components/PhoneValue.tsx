import { Link } from 'react-router-dom';
import { shortName, withArticle } from '../seo/phones';
import { bestPrice, CONDITIONS, pounds, PriceList, USUAL_CONDITION } from '../seo/prices';
import { CatalogueDevice } from '../services/catalogue';
import { Faq } from './FaqList';

/** "A 256GB iPhone 15 in working condition is worth up to £310 today..." written from the real prices. */
export function phoneValueText(device: CatalogueDevice, list: PriceList): string[] {
  const name = shortName(device.name);
  const storages = device.storageOptions || [];
  const [smallest] = storages;
  const largest = storages[storages.length - 1];
  const working = bestPrice(list, smallest, USUAL_CONDITION);
  const broken = bestPrice(list, smallest, 'Broken');
  const asNew = bestPrice(list, smallest, 'New');
  const text: string[] = [];

  if (working && broken && asNew) {
    const kept = Math.round((broken.price / asNew.price) * 100);
    text.push(
      `The best offer today for a ${smallest} ${name} in working condition is ${pounds(working.price)}. Like new, it rises to ${pounds(asNew.price)}, and a broken one that still turns on fetches ${pounds(broken.price)}, which is ${kept}% of the top price.`,
    );
  }

  const bigger = largest !== smallest ? bestPrice(list, largest, USUAL_CONDITION) : null;
  if (working && bigger && bigger.price > working.price) {
    text.push(
      `Storage matters too. Going from ${smallest} to ${largest} adds ${pounds(bigger.price - working.price)} in working condition, so check Settings before you pick an option.`,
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
  const maker = device.brand?.name;
  const apple = maker === 'Apple';
  const samsung = maker === 'Samsung';
  const [smallest] = device.storageOptions || [];
  const broken = bestPrice(list, smallest, 'Broken');

  return [
    {
      question: `Can I sell ${withArticle(name)} with a cracked screen?`,
      answer: `Yes. Choose Broken as the condition${broken ? `, which pays up to ${pounds(broken.price)} for the ${smallest} model today` : ''}. The recycler checks the phone when it arrives. If the damage is worse than you described they may offer a lower price, and you can say no and ask for it back.`,
    },
    {
      question: `How do I check how much storage my ${name} has?`,
      answer: apple
        ? 'Open Settings, then General, then About, and look for Capacity.'
        : samsung
          ? 'Open Settings, then Battery and device care, then Storage. The total is shown at the top.'
          : 'Open Settings, then Storage. The total is shown at the top.',
    },
    {
      question: `What should I do before I post my ${name}?`,
      answer: apple
        ? 'Back it up, sign out of your Apple Account so Find My turns off, erase all content and settings, then take out the SIM if it has one.'
        : `Back it up, remove your ${samsung ? 'Google and Samsung accounts' : 'Google account'}, run a factory data reset, then take out the SIM and any memory card.`,
    },
    {
      question: 'When will I get paid?',
      answer: 'Most sellers are paid by bank transfer within 1 to 3 working days of their phone arriving and being checked.',
    },
  ];
}

/** Best price for every storage size and condition, with a plain-English summary. */
export default function PhoneValue({ device, list }: { device: CatalogueDevice; list: PriceList }) {
  const storages = (device.storageOptions || []).filter((storage) => bestPrice(list, storage, USUAL_CONDITION));
  if (storages.length === 0) return null;
  const guide =
    device.brand?.name === 'Apple'
      ? { to: '/guides/wipe-iphone-before-selling', label: 'How to wipe your iPhone' }
      : device.brand?.name === 'Samsung'
        ? { to: '/guides/wipe-samsung-galaxy-before-selling', label: 'How to wipe your Galaxy' }
        : { to: '/guides/post-a-phone-safely', label: 'How to post it safely' };

  return (
    <>
      <div className="overflow-x-auto rounded-2xl bg-white">
        <table className="w-full min-w-[420px] text-left text-sm">
          <caption className="sr-only">Best price today for each storage size and condition</caption>
          <thead>
            <tr className="border-b border-ink-200 text-ink-600">
              <th scope="col" className="px-4 py-3 font-medium">
                Condition
              </th>
              {storages.map((storage) => (
                <th key={storage} scope="col" className="px-3 py-3 text-right font-medium last:pr-5">
                  {storage}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {CONDITIONS.map((condition) => (
              <tr key={condition} className="border-b border-ink-200 last:border-0">
                <th scope="row" className="px-4 py-3 font-semibold text-ink-1000">
                  {condition}
                </th>
                {storages.map((storage) => {
                  const best = bestPrice(list, storage, condition);
                  return (
                    <td key={storage} className="px-3 py-3 text-right text-base font-bold tabular-nums text-ink-1000 last:pr-5">
                      {best ? pounds(best.price) : '–'}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="mt-5 max-w-3xl space-y-3">
        {phoneValueText(device, list).map((paragraph) => (
          <p key={paragraph}>{paragraph}</p>
        ))}
      </div>
      <p className="mt-5 flex flex-wrap gap-x-6 gap-y-3 text-sm">
        <Link to="/guides/check-phone-condition" className="link-underline">
          Work out the condition
        </Link>
        <Link to={guide.to} className="link-underline">
          {guide.label}
        </Link>
      </p>
    </>
  );
}
