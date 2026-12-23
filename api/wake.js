// Vercel calls this every morning (see "crons" in vercel.json). Our API sleeps when nobody uses it, and it sends the
// day 1, 3 and 7 "post your phone" emails while it is awake. Waking it is enough, so there is nothing secret here.
import { askApi } from './_api.js';

export default async function handler(_request, response) {
  response.setHeader('Cache-Control', 'no-store');
  try {
    const { status } = await askApi('/health', { timeout: 55000 });
    return response.status(status === 200 ? 200 : 502).json({ success: status === 200 });
  } catch (error) {
    console.error('Wake:', error);
    return response.status(502).json({ success: false });
  }
}
