// Shared by the two functions that serve blog articles. Plain JavaScript with no packages.
export const SITE_URL = 'https://www.recyclemydevice.co.uk';
export const SITE_NAME = 'Recycle My Device';

const API = (process.env.VITE_API_BASE_URL || process.env.BACKEND_URL || 'https://recyclemydeviceuk-backend.onrender.com')
  .trim()
  .replace(/\/+$/, '')
  .replace(/\/api$/, '');

/** Asks our API. Returns the status and, when it worked, the data. */
export async function askApi(path) {
  const response = await fetch(`${API}/api${path}`, { signal: AbortSignal.timeout(8000) });
  const body = await response.json().catch(() => null);
  return { status: response.status, data: response.ok && body?.success ? body.data : null };
}

export const escapeHtml = (text = '') =>
  String(text).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** JSON that is safe inside a <script> tag. */
export const scriptJson = (value) => JSON.stringify(value).replace(/</g, '\\u003c');
