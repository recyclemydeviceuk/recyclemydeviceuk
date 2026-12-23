// Both panels call this after a save, so the change is on the website straight away instead of within a few minutes.
//   POST /api/refresh   { "paths": ["/sell/iphone-15"] }   with the admin's or recycler's sign-in token
// A recycler's prices are on nearly every page, and so is what a condition means, so those saves send { "all": true }.
import { dangerouslyDeleteByTag, invalidateByTag } from '@vercel/functions';
import { askApi } from './_api.js';
import { pageTag, remember } from './_lib.js';

export default async function handler(request, response) {
  response.setHeader('Cache-Control', 'no-store');
  const { authorization } = request.headers;
  if (request.method !== 'POST' || !authorization) return response.status(401).json({ success: false });

  try {
    // Our API decides who is signed in
    const signedIn = async (path) => (await askApi(path, { headers: { authorization }, timeout: 8000 })).status === 200;
    if (!(await signedIn('/admin/pages?kind=existing&status=draft')) && !(await signedIn('/auth/recycler/profile'))) {
      return response.status(401).json({ success: false });
    }

    const paths = [].concat(request.body?.paths || []).filter((path) => typeof path === 'string' && path.startsWith('/')).slice(0, 20);
    await remember('changed', Date.now());
    if (request.body?.all === true) {
      await dangerouslyDeleteByTag('site');
      return response.status(200).json({ success: true });
    }
    await Promise.all([
      dangerouslyDeleteByTag([...paths.map(pageTag), 'sitemap']), // these must be right on the next visit
      invalidateByTag('site'), // the rest refresh themselves as people visit them
    ]);
    return response.status(200).json({ success: true });
  } catch (error) {
    console.error('Refresh:', error);
    return response.status(502).json({ success: false });
  }
}
