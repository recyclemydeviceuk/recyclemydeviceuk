import { Crumb } from './Seo';
import { firstThatFits } from './text';

/** [name, street address, postcode, miles from the centre] */
export type LocalSpot = [string, string, string, number];

export interface PlaceLink {
  slug: string;
  name: string;
}

export interface TownPage {
  kind: 'town';
  slug: string;
  name: string;
  /** Adds the county when two towns share a name: "Newport, Isle of Wight" */
  label: string;
  county: PlaceLink | null;
  region: PlaceLink;
  council: string;
  outcodes: string[];
  branchCount: number;
  branches: LocalSpot[];
  centres: LocalSpot[];
  near: (PlaceLink & { miles: number })[];
  recyclers: { name: string; city: string; miles: number }[];
}

export interface AreaPage {
  kind: 'region' | 'county';
  slug: string;
  name: string;
  /** The region a county belongs to. */
  region: PlaceLink;
  counties: (PlaceLink & { towns: number })[];
  towns: (PlaceLink & { branches: number })[];
  /** Other counties in the same region, or the other regions. */
  siblings: PlaceLink[];
}

export interface HubPage {
  kind: 'hub';
  towns: number;
  /** [slug, name, county or region] for the town search */
  all: [string, string, string][];
  regions: (PlaceLink & { towns: number; counties: PlaceLink[]; biggest: PlaceLink[] })[];
}

export type PlacePage = TownPage | AreaPage | HubPage;

export const PLACES_PATH = '/sell-my-phone';
export const placePath = (slug: string) => `${PLACES_PATH}/${slug}`;

export function placeCrumbs(place: PlacePage): Crumb[] {
  const crumbs = [
    { name: 'Home', path: '/' },
    { name: 'UK locations', path: PLACES_PATH },
  ];
  if (place.kind === 'hub') return crumbs;
  if (place.kind !== 'region') crumbs.push({ name: place.region.name, path: placePath(place.region.slug) });
  if (place.kind === 'town' && place.county) crumbs.push({ name: place.county.name, path: placePath(place.county.slug) });
  return [...crumbs, { name: place.name, path: placePath(place.slug) }];
}

/** "a", "a and b", "a, b and c" */
export const listOf = (items: string[]) =>
  items.length < 2 ? items.join('') : `${items.slice(0, -1).join(', ')} and ${items[items.length - 1]}`;

/** "the East Midlands", but plain "Kent" */
export const inArea = (name: string) =>
  /^(East Midlands|West Midlands|East of England|Isle of Wight)$/.test(name) ? `the ${name}` : name;

const distance = (miles: number) =>
  miles < 0.3 ? 'right by the centre' : miles < 1 ? 'less than a mile from the centre' : `${miles} miles from the centre`;

const NUMBER_WORDS = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine'];
const count = (n: number) => NUMBER_WORDS[n] || String(n);

export const spotAddress = ([, street, postcode]: LocalSpot) => [street, postcode].filter(Boolean).join(', ');

/** Where the phone goes, worded around how far away the recyclers really are. */
export function recyclerSentence(town: TownPage): string {
  const { recyclers, name } = town;
  if (recyclers.length === 0) return 'We’re an online service, so you can do all of it from home.';

  const names = listOf(recyclers.map((recycler) => recycler.name));
  const city = recyclers[0].city;
  const together = recyclers.every((recycler) => recycler.city === city);
  const one = recyclers.length === 1;
  if (!together) return `Your phone goes by free tracked post to the recycler you choose: ${names}. There’s no shop to visit in ${name}.`;

  const miles = recyclers[0].miles;
  if (miles < 2) {
    return `${names} ${one ? 'is' : 'are both'} based here in ${name}. It’s a postal service all the same, so you don’t need to arrange a visit.`;
  }
  if (miles <= 30) {
    return `${names} ${one ? 'is' : 'are both'} about ${miles} miles away in ${city}, so your phone doesn’t have far to go. It travels by free tracked post.`;
  }
  return `There’s no shop to find in ${name}, because it’s all done by post. ${names} ${one ? 'is' : 'are both'} in ${city}, about ${miles} miles away, and your phone gets there by free tracked delivery.`;
}

/** Branches are often named after the town itself, which says nothing on that town's page. Use the street then. */
export const branchName = ([name, street]: LocalSpot, town: TownPage) =>
  name.toLowerCase() === town.name.toLowerCase() && street ? street.replace(/^[\d\s,/-]+[a-z]?\s+(?=\S)/i, '') : name;

/** How easy it is to post from this town, worded around the real number of branches. */
export function branchSentence(town: TownPage): string {
  const [nearest] = town.branches;
  const closest = `The closest is ${branchName(nearest, town)}${nearest[2] ? ` (${nearest[2]})` : ''}, ${distance(nearest[3])}.`;
  const n = town.branchCount;
  const areas = town.outcodes.length > 1 ? ` Between them, the branches around here cover ${listOf(town.outcodes)}.` : '';
  if (n >= 15) return `You’re spoilt for choice: there are ${n} Post Office branches within three miles of the middle of ${town.name}. ${closest}${areas}`;
  if (n >= 5) return `There are ${count(n)} Post Office branches within three miles of the middle of ${town.name}. ${closest}${areas}`;
  return `${town.name} has ${count(n)} Post Office branches within three miles of the centre, so it’s worth checking opening times before you set off. ${closest}`;
}

export function centreSentence(town: TownPage): string {
  const [centre] = town.centres;
  const council = `${town.council}${/council|city$/i.test(town.council) ? '' : ' council'}`;
  if (!centre) return `Household recycling centres take old phones with other small electricals. ${council} lists yours on its website.`;
  return `Household recycling centres take old phones with other small electricals. Check opening times with ${council} first, because some sites need a booking or only take local residents.`;
}

export function placeSeo(place: PlacePage): { title: string; description: string } {
  if (place.kind === 'hub') {
    return {
      title: 'Sell My Phone Near Me | Towns and Cities Across the UK',
      description: `Find your town to see where to post your old phone free, what it’s worth today and how to recycle it locally. ${place.towns} UK towns and cities covered.`,
    };
  }
  if (place.kind === 'town') {
    const [nearest] = place.branches;
    const about = (offices: string) => `Sell your old phone in ${place.label}. Compare UK recyclers, post it free from ${offices} and get paid by bank transfer.`;
    const offices = `${place.branchCount} nearby Post Offices`;
    return {
      title: `Sell My Phone in ${place.label} | Compare Offers`,
      description: firstThatFits(about(`${offices}, including ${branchName(nearest, place)},`), about(offices)),
    };
  }
  return {
    title: `Sell My Phone in ${inArea(place.name)} | Compare Offers`,
    description: firstThatFits(
      `Sell your old phone anywhere in ${inArea(place.name)}. Compare UK recyclers, post it free and find local branches in ${place.towns.length} places, from ${place.towns[0].name} to ${place.towns[place.towns.length - 1].name}.`,
      `Sell your old phone anywhere in ${inArea(place.name)}. Compare UK recyclers, post it free and find local branches in ${place.towns.length} places.`,
    ),
  };
}
