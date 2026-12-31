// Asks our API. Used by the functions in this folder, the build and the development server.

const API = (process.env.VITE_API_BASE_URL || process.env.BACKEND_URL || 'https://recyclemydeviceuk-backend.onrender.com')
  .trim()
  .replace(/\/+$/, '')
  .replace(/\/api$/, '');

/** Asks our API. Returns the status and, when it worked, the data. */
export async function askApi(path, { timeout = 6000, headers } = {}) {
  const response = await fetch(`${API}/api${path}`, { headers, signal: AbortSignal.timeout(timeout) });
  const body = await response.json().catch(() => null);
  return { status: response.status, data: response.ok && body?.success ? body.data : null };
}

const pick = (item, keys) => Object.fromEntries(keys.filter((key) => item[key] !== undefined).map((key) => [key, item[key]]));

/** Phones, prices, articles, questions, reviews and the panel's pages, as they are right now. */
export async function fetchSite(timeout) {
  const get = async (path) => {
    const { status, data } = await askApi(path, { timeout });
    if (!data) throw new Error(`${path} answered ${status}`);
    return data;
  };
  const fetchedAt = Date.now(); // from before asking, so a save made meanwhile counts as newer
  const [site, pricing, reviews] = await Promise.all([get('/customer/site'), get('/customer/pricing'), get('/customer/reviews?limit=30')]);
  if (site.devices.length === 0 || pricing.length === 0) throw new Error('no phones or prices came back');
  return {
    fetchedAt,
    ...site,
    // Only public details are kept: no recycler emails or phone numbers
    pricing: pricing.map(({ deviceId, pricing: list }) => ({
      deviceId,
      pricing: list.map(({ recycler, storagePricing }) => ({
        recycler: pick(recycler, ['id', 'name', 'city', 'logo', 'usps', 'score', 'outsideRating', 'offer', 'hasTerms']),
        storagePricing,
      })),
    })),
    reviews,
  };
}
