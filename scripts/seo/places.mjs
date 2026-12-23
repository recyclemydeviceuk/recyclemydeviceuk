/** Turns seo-data/places.json into what goes on each location page. */

function miles(a, b) {
  const rad = (degrees) => (degrees * Math.PI) / 180;
  const h =
    Math.sin(rad(b.lat - a.lat) / 2) ** 2 +
    Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(rad(b.lon - a.lon) / 2) ** 2;
  return 3958.8 * 2 * Math.asin(Math.sqrt(h));
}

export function placePages({ regions, counties, towns }, recyclers) {
  const link = ({ slug, name }) => ({ slug, name });
  const byName = (a, b) => a.name.localeCompare(b.name, 'en');
  const bySlug = new Map([...regions, ...counties, ...towns].map((place) => [place.slug, place]));
  const biggest = (list) => [...list].sort((a, b) => b.pop - a.pop);
  const inRegion = (slug) => towns.filter((town) => town.region === slug);
  const inCounty = (slug) => towns.filter((town) => town.county === slug);
  const located = recyclers
    .map((recycler) => ({ recycler, at: biggest(towns.filter((town) => town.name === recycler.city))[0] }))
    .filter(({ at }) => at);
  const townLinks = (list) => [...list].sort(byName).map((town) => ({ ...link(town), branches: town.branchCount }));
  const countiesIn = (slug) =>
    counties
      .filter((county) => county.region === slug)
      .sort(byName)
      .map((county) => ({ ...link(county), towns: inCounty(county.slug).length }));

  return [
    {
      kind: 'hub',
      towns: towns.length,
      all: [...towns].sort(byName).map((town) => [town.slug, town.name, bySlug.get(town.county || town.region).name]),
      regions: regions.map((region) => ({
        ...link(region),
        towns: inRegion(region.slug).length,
        counties: countiesIn(region.slug).map(link),
        biggest: biggest(inRegion(region.slug)).slice(0, 8).map(link),
      })),
    },
    ...regions.map((region) => ({
      kind: 'region',
      ...link(region),
      region: link(region),
      counties: countiesIn(region.slug),
      towns: townLinks(inRegion(region.slug)),
      siblings: regions.filter((other) => other !== region).map(link),
    })),
    ...counties.map((county) => ({
      kind: 'county',
      ...link(county),
      region: link(bySlug.get(county.region)),
      counties: [],
      towns: townLinks(inCounty(county.slug)),
      siblings: counties.filter((other) => other !== county && other.region === county.region).sort(byName).map(link),
    })),
    ...towns.map((town) => ({
      kind: 'town',
      ...link(town),
      label: town.ambiguous ? `${town.name}, ${bySlug.get(town.county || town.region).name}` : town.name,
      county: town.county ? link(bySlug.get(town.county)) : null,
      region: link(bySlug.get(town.region)),
      council: town.council,
      outcodes: town.outcodes,
      branchCount: town.branchCount,
      branches: town.branches,
      centres: town.centres,
      near: town.near.map(([slug, distance]) => ({ ...link(bySlug.get(slug)), miles: distance })),
      recyclers: located.map(({ recycler, at }) => ({ name: recycler.name, city: recycler.city, miles: Math.round(miles(town, at)) })),
    })),
  ];
}
