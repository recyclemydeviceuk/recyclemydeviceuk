#!/usr/bin/env python3
"""Rebuild seo-data/places.json: the towns, counties and regions behind the /sell-my-phone pages.

Run it by hand every few months (Post Office branches open and close), then check the diff and commit:

    python3 scripts/seo/build_places.py            # downloads into .seo-cache/ and rebuilds
    python3 scripts/seo/build_places.py --cache X  # use files already downloaded into X

Sources (credited on the pages that use them):
  GeoNames, CC BY 4.0                  which places exist and roughly how big they are
  postcodes.io (ONS / Ordnance Survey) council, region and postcode district, Open Government Licence
  OpenStreetMap contributors, ODbL     Post Office branches and recycling centres
"""
import argparse, collections, io, json, math, pathlib, re, sys, time, unicodedata, urllib.parse, urllib.request, zipfile

ROOT = pathlib.Path(__file__).resolve().parents[2]
AGENT = {'User-Agent': 'static-site-build/1.0'}
OVERPASS = ['https://overpass-api.de/api/interpreter', 'https://maps.mail.ru/osm/tools/overpass/api/interpreter']

# Smallest place that gets its own page. Lancashire goes lower because both current recyclers are in Preston.
MIN_POPULATION = {'ENG': 17000, 'SCT': 12000, 'WLS': 10500, 'NIR': 9000}
MIN_POPULATION_LANCASHIRE = 4800
MIN_BRANCHES = 2  # a page with nowhere local to post from is not worth having

# GeoNames lists hundreds of overlapping London neighbourhoods, so these are picked by hand.
LONDON = """Acton|Barking|Barnes|Battersea|Beckenham|Bethnal Green|Bexleyheath|Brixton|Bromley|Camden Town|Carshalton|Catford|
Chelsea|Chessington|Chingford|Chiswick|Clapham|Coulsdon|Croydon|Crystal Palace|Dagenham|Ealing|East Ham|Edgware|Edmonton|Eltham|
Enfield Town|Erith|Feltham|Finchley|Fulham|Greenwich|Hackney|Hammersmith|Harrow|Hayes|Hendon|Hornchurch|Hounslow|Ilford|Islington|
Kensington|Kingston upon Thames|Lewisham|Leyton|Leytonstone|Mitcham|Morden|New Malden|Northolt|Orpington|Peckham|Pinner|Purley|
Putney|Richmond|Romford|Ruislip|Sidcup|Southall|Stanmore|Stratford|Streatham|Surbiton|Sutton|Tooting|Tottenham|Twickenham|
Upminster|Uxbridge|Walthamstow|Wandsworth|Wembley|Wimbledon|Wood Green|Woolwich|Barnet|Welling|Paddington|Canary Wharf|
Teddington|Isleworth|Greenford|Wallington""".replace('\n', '').split('|')

RENAME = {
    'Enfield Town': 'Enfield', 'Kingston upon Hull': 'Hull', 'Saint Leonards-on-Sea': 'St Leonards-on-Sea',
    'Londonderry County Borough': 'Derry/Londonderry', 'Londonderry': 'Derry/Londonderry', 'Derry': 'Derry/Londonderry',
    'City of London': 'London', 'Royal Leamington Spa': 'Leamington Spa', 'Royal Tunbridge Wells': 'Tunbridge Wells',
    'Barrow in Furness': 'Barrow-in-Furness', 'Ashton in Makerfield': 'Ashton-in-Makerfield', 'Chalfont Saint Peter': 'Chalfont St Peter',
    'Newcastle under Lyme': 'Newcastle-under-Lyme', 'Newark on Trent': 'Newark-on-Trent', 'Houghton-Le-Spring': 'Houghton-le-Spring',
    'Great Malvern': 'Malvern', 'Wigston Magna': 'Wigston', 'Staines': 'Staines-upon-Thames', 'East Dereham': 'Dereham', 'Bo’ness': "Bo'ness",
}
# London has its own list; the rest are estates and villages GeoNames counts as towns.
SKIP = set('London|City of Westminster|Meikle Earnock|Kempston Hardwick|Dalserf|Coity|High Blantyre|Bowthorpe|Evington|Humberstone|Burngreave|'
           'Glen Parva|Bartley Green|Viewpark|Gelligaer|Lofthouse|Hawarden|Boughton|Dhekelia'.split('|'))

# Council area -> the county people actually use. Two-tier areas already come with a county.
COUNTY = {
    'Lancashire': 'Blackburn with Darwen|Blackpool', 'Greater Manchester': 'Bolton|Bury|Manchester|Oldham|Rochdale|Salford|Stockport|Tameside|Trafford|Wigan',
    'Merseyside': 'Knowsley|Liverpool|Sefton|St. Helens|Wirral', 'Cheshire': 'Cheshire East|Cheshire West and Chester|Halton|Warrington',
    'Cumbria': 'Cumberland|Westmorland and Furness', 'Tyne and Wear': 'Gateshead|Newcastle upon Tyne|North Tyneside|South Tyneside|Sunderland',
    'County Durham': 'County Durham|Darlington|Hartlepool|Stockton-on-Tees', 'Northumberland': 'Northumberland',
    'North Yorkshire': 'North Yorkshire|York|Middlesbrough|Redcar and Cleveland', 'South Yorkshire': 'Barnsley|Doncaster|Rotherham|Sheffield',
    'West Yorkshire': 'Bradford|Calderdale|Kirklees|Leeds|Wakefield', 'East Riding of Yorkshire': 'East Riding of Yorkshire|Kingston upon Hull, City of',
    'Lincolnshire': 'North East Lincolnshire|North Lincolnshire', 'Derbyshire': 'Derby', 'Nottinghamshire': 'Nottingham', 'Leicestershire': 'Leicester',
    'Rutland': 'Rutland', 'Northamptonshire': 'North Northamptonshire|West Northamptonshire', 'West Midlands county': 'Birmingham|Coventry|Dudley|Sandwell|Solihull|Walsall|Wolverhampton',
    'Staffordshire': 'Stoke-on-Trent', 'Shropshire': 'Shropshire|Telford and Wrekin', 'Herefordshire': 'Herefordshire, County of',
    'Bedfordshire': 'Bedford|Central Bedfordshire|Luton', 'Cambridgeshire': 'Peterborough', 'Essex': 'Southend-on-Sea|Thurrock',
    'Berkshire': 'Bracknell Forest|Reading|Slough|West Berkshire|Windsor and Maidenhead|Wokingham', 'Buckinghamshire': 'Buckinghamshire|Milton Keynes',
    'East Sussex': 'Brighton and Hove', 'Hampshire': 'Portsmouth|Southampton', 'Isle of Wight': 'Isle of Wight', 'Kent': 'Medway',
    'Bristol': 'Bristol, City of', 'Somerset': 'Somerset|Bath and North East Somerset|North Somerset', 'Gloucestershire': 'South Gloucestershire',
    'Wiltshire': 'Swindon|Wiltshire', 'Dorset': 'Bournemouth, Christchurch and Poole|Dorset', 'Devon': 'Plymouth|Torbay', 'Cornwall': 'Cornwall',
    # Wales: the preserved counties
    'Gwent': 'Blaenau Gwent|Caerphilly|Monmouthshire|Newport|Torfaen', 'Glamorgan': 'Cardiff|Vale of Glamorgan|Bridgend|Merthyr Tydfil|Rhondda Cynon Taf|Neath Port Talbot|Swansea',
    'Dyfed': 'Carmarthenshire|Ceredigion|Pembrokeshire', 'Gwynedd and Anglesey': 'Gwynedd|Isle of Anglesey', 'Clwyd': 'Conwy|Denbighshire|Flintshire|Wrexham', 'Powys': 'Powys',
    # Scotland: neighbouring council areas grouped under familiar names
    'Aberdeenshire': 'Aberdeen City|Aberdeenshire|Moray', 'Tayside': 'Angus|Dundee City|Perth and Kinross', 'Fife': 'Fife',
    'Lothian': 'City of Edinburgh|East Lothian|Midlothian|West Lothian', 'Forth Valley': 'Clackmannanshire|Falkirk|Stirling',
    'Lanarkshire': 'Glasgow City|North Lanarkshire|South Lanarkshire', 'Renfrewshire and Inverclyde': 'East Renfrewshire|Inverclyde|Renfrewshire',
    'Dunbartonshire': 'East Dunbartonshire|West Dunbartonshire|Argyll and Bute', 'Ayrshire': 'East Ayrshire|North Ayrshire|South Ayrshire',
    'Highland': 'Highland', 'Southern Scotland': 'Dumfries and Galloway|Scottish Borders',
}
DISTRICT_COUNTY = {d: c for c, ds in COUNTY.items() for d in ds.split('|')}

# Northern Ireland's councils cross the six counties, so its towns are placed by name.
NI_COUNTY = {t: c for c, ts in {
    'County Antrim': 'Belfast|Antrim|Ballymena|Ballyclare|Carrickfergus|Larne|Lisburn|Newtownabbey|Ballymoney|Glengormley|Dunmurry|Crumlin|Ballycastle|Portrush|Randalstown|Whitehead|Carnmoney|Jordanstown|Derriaghy',
    'County Armagh': 'Armagh|Craigavon|Lurgan|Portadown', 'County Fermanagh': 'Enniskillen',
    'County Down': 'Bangor|Newtownards|Newry|Banbridge|Comber|Holywood|Downpatrick|Dundonald|Warrenpoint|Ballynahinch|Newcastle|Dromore|Castlereagh|Donaghadee|Kilkeel|Carryduff',
    'County Londonderry': 'Derry/Londonderry|Coleraine|Limavady|Magherafelt|Portstewart|Maghera',
    'County Tyrone': 'Omagh|Cookstown|Dungannon|Strabane|Coalisland',
}.items() for t in ts.split('|')}

REGIONS = [  # postcodes.io name, page name
    ('North West', 'North West England'), ('North East', 'North East England'), ('Yorkshire and The Humber', 'Yorkshire and the Humber'),
    ('East Midlands', 'East Midlands'), ('West Midlands', 'West Midlands'), ('East of England', 'East of England'), ('London', 'London'),
    ('South East', 'South East England'), ('South West', 'South West England'), ('Scotland', 'Scotland'), ('Wales', 'Wales'),
    ('Northern Ireland', 'Northern Ireland'),
]


def slugify(text):
    text = unicodedata.normalize('NFKD', text).encode('ascii', 'ignore').decode().lower().replace("'", '').replace('&', 'and')
    return re.sub(r'[^a-z0-9]+', '-', text).strip('-')


def miles(a, b):
    la1, lo1, la2, lo2 = map(math.radians, (a['lat'], a['lon'], b['lat'], b['lon']))
    h = math.sin((la2 - la1) / 2) ** 2 + math.cos(la1) * math.cos(la2) * math.sin((lo2 - lo1) / 2) ** 2
    return 3958.8 * 2 * math.asin(math.sqrt(h))


def fetch(url, data=None, headers=None, timeout=280):
    return urllib.request.urlopen(urllib.request.Request(url, data, {**AGENT, **(headers or {})}), timeout=timeout).read()


def cached(path, make):
    if not path.exists():
        path.write_bytes(make())
    return path.read_bytes()


def overpass(selector):
    query = f'[out:json][timeout:250];area["ISO3166-1"="GB"][admin_level=2]->.a;nwr{selector}(area.a);out center tags;'
    for attempt in range(10):
        try:
            body = fetch(OVERPASS[attempt % len(OVERPASS)], urllib.parse.urlencode({'data': query}).encode())
            if len(json.loads(body)['elements']) > 500:
                return body
        except Exception as error:  # busy servers are normal: wait and try the next one
            print('  overpass busy:', str(error)[:80])
        time.sleep(20)
    sys.exit('Overpass is not answering. Try again later.')


def load_candidates(cache):
    raw = cached(cache / 'GB.txt', lambda: zipfile.ZipFile(io.BytesIO(fetch('https://download.geonames.org/export/dump/GB.zip'))).read('GB.txt'))
    rows = []
    for line in raw.decode('utf8').splitlines():
        c = line.split('\t')
        if c[6] == 'P' and c[8] == 'GB' and c[10]:
            rows.append(dict(name=c[1], lat=float(c[4]), lon=float(c[5]), code=c[7], nation=c[10], area=c[11], pop=int(c[14] or 0)))
    places = []
    for name in LONDON:
        matches = sorted((r for r in rows if r['name'] == name and r['area'] == 'GLA'), key=lambda r: -r['pop'])
        if matches:
            places.append(matches[0])
        else:
            print('  not in GeoNames:', name)
    for r in rows:
        if r['area'] == 'GLA' or r['name'] in SKIP or r['code'] in ('PPLX', 'PPLL', 'PPLH', 'PPLQ', 'PPLW', 'PPLF'):
            continue  # parts of a bigger town, hamlets and abandoned places
        limit = MIN_POPULATION_LANCASHIRE if r['area'] == 'H2' else MIN_POPULATION.get(r['nation'], 10 ** 9)
        if r['pop'] >= limit:
            places.append(r)
    for r in places:
        r['name'] = RENAME.get(r['name'], re.sub(r'^Saint ', 'St ', r['name']))
    return places


def add_admin_areas(places, cache):
    path = cache / 'admin.json'
    known = json.loads(path.read_text()) if path.exists() else {}
    key = lambda r: f"{r['lat']},{r['lon']}"
    todo = [r for r in places if key(r) not in known]
    for i in range(0, len(todo), 80):
        chunk = todo[i:i + 80]
        body = json.dumps({'geolocations': [dict(longitude=r['lon'], latitude=r['lat'], limit=1, radius=2000) for r in chunk]}).encode()
        for r, found in zip(chunk, json.loads(fetch('https://api.postcodes.io/postcodes', body, {'Content-Type': 'application/json'}))['result']):
            p = (found['result'] or [None])[0]
            known[key(r)] = p and {k: p[k] for k in ('outcode', 'admin_district', 'admin_county', 'region', 'country')}
        time.sleep(0.4)
    path.write_text(json.dumps(known))
    for r in places:
        r['admin'] = known[key(r)]
    return [r for r in places if r['admin']]


def county_of(place):
    admin = place['admin']
    if admin['country'] == 'Northern Ireland':
        return NI_COUNTY.get(place['name'])
    if admin['region'] == 'London':
        return None  # the region page does this job
    return admin['admin_county'] or DISTRICT_COUNTY.get(admin['admin_district'])


def council_name(admin):
    name = admin['admin_district']
    for tail in (', City of', ', County of'):
        name = name.removesuffix(tail)
    return name


def tidy(name):
    """Without the "(" or "&" left behind when "Post Office" is taken out of "Kams Newsagent (Post Office counter)"."""
    name = name.strip(' -,()')
    if name.count('(') > name.count(')'):
        name = name[:name.rindex('(')]
    return re.sub(r'\s+', ' ', name).strip(' -,&(')


def load_branches(cache):
    out = []
    for e in json.loads(cached(cache / 'po.json', lambda: overpass('["amenity"="post_office"]')))['elements']:
        t = e['tags']
        if not (t.get('brand') == 'Post Office' or 'Post Office' in t.get('operator', '') or t.get('ref:pol_id')):
            continue  # parcel shops and other firms
        street, postcode = t.get('addr:street'), (t.get('addr:postcode') or '').upper()
        if not re.fullmatch(r'[A-Z]{1,2}\d[A-Z\d]? \d[A-Z]{2}', postcode) or any(k.startswith('disused') for k in t):
            continue
        name = t.get('name') or t.get('branch') or t.get('addr:city') or ''
        if not name or re.search(r'enquiry|sorting|delivery office|mail boxes|\bdhl\b|fedex', name, re.I):
            continue
        name = tidy(re.sub(r'\s*\b(?:sub[ -])?post[ -]office\b\s*', ' ', name, flags=re.I)) or street
        if not name:
            continue
        number = (t.get('addr:housenumber') or '').replace(';', '-')
        out.append(dict(lat=e.get('lat') or e['center']['lat'], lon=e.get('lon') or e['center']['lon'], name=name,
                        address=f'{number} {street}'.strip() if street else '', postcode=postcode))
    return out


COUNCIL_SITE = re.compile(r'household|hwrc|civic amenity|amenity (site|centre)|recycling (centre|center)|re-?use|\btip\b', re.I)
PRIVATE_FIRM = re.compile(r'metal|\bltd\b|limited|\bplc\b|tyre|\bwood\b|aggregate|\bskips?\b|demolition|materials|transfer|rubber|scrap|\btrade\b|'
                          r'commercial|\bcars?\b|vehicle|bottle|textile|cloth|\bhire\b|computer|furniture|charity|paper|industrial|prison|refuse|\bpoint\b', re.I)


def load_centres(cache):
    out = []
    for e in json.loads(cached(cache / 'rc.json', lambda: overpass('["amenity"="recycling"]["recycling_type"="centre"]')))['elements']:
        t = e['tags']
        name = t.get('name', '')
        # Only council household sites, not charity banks, scrap yards or private firms
        if not COUNCIL_SITE.search(name) or PRIVATE_FIRM.search(name) or t.get('access') in ('private', 'no'):
            continue
        if re.fullmatch(r'(household )?(waste )?(and )?recycling (centre|center)', name.strip(), re.I) and not t.get('addr:street'):
            continue  # no way to tell which one it is
        if t.get('recycling:electrical_appliances') == 'no' or t.get('recycling:small_appliances') == 'no':
            continue
        out.append(dict(lat=e.get('lat') or e['center']['lat'], lon=e.get('lon') or e['center']['lon'], name=name.strip(),
                        address=t.get('addr:street', ''), postcode=(t.get('addr:postcode') or '').upper()))
    return out


def nearest(place, items, limit, within):
    found = sorted(((miles(place, i), i) for i in items if abs(i['lat'] - place['lat']) < within / 60), key=lambda x: x[0])
    out, seen = [], set()
    for d, i in found:
        key = (i['name'].lower(), i['postcode'])
        if d <= within and key not in seen:
            seen.add(key)
            out.append((d, i))
    return out[:limit], len(out)


def main():
    args = argparse.ArgumentParser()
    args.add_argument('--cache', default=ROOT / '.seo-cache', type=pathlib.Path)
    cache = args.parse_args().cache
    cache.mkdir(exist_ok=True)

    places = add_admin_areas(load_candidates(cache), cache)
    branches, centres = load_branches(cache), load_centres(cache)
    print(len(places), 'places', len(branches), 'branches', len(centres), 'recycling centres')

    # Drop places that sit on top of a bigger one, and places without local branches
    places.sort(key=lambda r: -r['pop'])
    kept = []
    for place in places:
        if any(miles(place, k) < 0.7 for k in kept):
            continue
        local, count = nearest(place, branches, 6, 3)
        if count < MIN_BRANCHES:
            continue
        place['branches'], place['branchCount'] = local, count
        place['centres'], _ = nearest(place, centres, 2, 10)
        place['county'] = county_of(place)
        place['region'] = dict(REGIONS)[place['admin']['region'] or place['admin']['country']]
        kept.append(place)

    # Counties with fewer than three towns fold into their region
    sizes = collections.Counter(p['county'] for p in kept)
    for p in kept:
        if p['county'] and sizes[p['county']] < 3:
            print('  folding', p['name'], '/', p['county'], 'into', p['region'])
            p['county'] = None

    region_slugs = {name: slugify(name) for _, name in REGIONS}
    taken = set(region_slugs.values())
    counties = {}
    for name in sorted({p['county'] for p in kept if p['county']}):
        slug = slugify(name)
        assert slug not in taken, slug
        taken.add(slug)
        counties[name] = dict(slug=slug, name=name.replace(' county', ' County'), region=region_slugs[next(p['region'] for p in kept if p['county'] == name)])

    names = collections.Counter(p['name'] for p in kept)
    for p in kept:
        slug = slugify(p['name'])
        if names[p['name']] > 1 or slug in taken:
            slug = slugify(f"{p['name']} {p['county'] or p['region']}")
            p['ambiguous'] = True
        assert slug not in taken, slug
        taken.add(slug)
        p['slug'] = slug

    towns = []
    for p in kept:
        near = sorted((o for o in kept if o is not p), key=lambda o: miles(p, o))[:8]
        outcodes = collections.Counter(b['postcode'].split(' ')[0] for _, b in nearest(p, branches, 99, 2.5)[0])
        outcodes[p['admin']['outcode']] += 99
        towns.append({
            'slug': p['slug'], 'name': p['name'], 'county': counties[p['county']]['slug'] if p['county'] else None,
            'region': region_slugs[p['region']], 'council': council_name(p['admin']), 'lat': round(p['lat'], 4), 'lon': round(p['lon'], 4),
            'pop': p['pop'], 'ambiguous': p.get('ambiguous', False), 'outcodes': [o for o, _ in outcodes.most_common(6)],
            'branchCount': p['branchCount'],
            'branches': [[b['name'], b['address'], b['postcode'], round(d, 1)] for d, b in p['branches']],
            'centres': [[c['name'], c['address'], c['postcode'], round(d, 1)] for d, c in p['centres']],
            'near': [[o['slug'], round(miles(p, o))] for o in near],
        })
    data = {
        'updated': time.strftime('%Y-%m-%d'),
        'regions': [dict(slug=region_slugs[n], name=n) for _, n in REGIONS],
        'counties': sorted(counties.values(), key=lambda c: c['name']),
        'towns': sorted(towns, key=lambda t: t['slug']),
    }
    lines = ',\n'.join(json.dumps(t, ensure_ascii=False, separators=(',', ':')) for t in data['towns'])
    head = json.dumps({k: v for k, v in data.items() if k != 'towns'}, ensure_ascii=False, indent=1)
    (ROOT / 'seo-data' / 'places.json').write_text(f'{head[:-2]},\n "towns": [\n{lines}\n]}}\n', encoding='utf8')
    print(len(towns), 'towns,', len(counties), 'counties,', len(REGIONS), 'regions')


if __name__ == '__main__':
    main()
