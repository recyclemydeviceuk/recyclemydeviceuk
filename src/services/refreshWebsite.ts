import type { InternalAxiosRequestConfig } from 'axios';

/**
 * The website keeps copies of its pages for a few minutes. After a save in the panel this asks for new ones, so the
 * change is live straight away. If it fails, the change still shows once the copies are a few minutes old.
 */

// What the public pages are made from
const SHOWN = /^\/admin\/(content|devices|pages|recyclers|reviews|utilities)(\/|$)/;

interface Saved {
  slug?: string;
  oldSlugs?: string[];
  path?: string;
  oldPaths?: string[];
}

function pathsOf(url: string, saved: Saved | undefined): string[] {
  const { slug, oldSlugs = [], path, oldPaths = [] } = saved || {};
  if (path) return [path, ...oldPaths];
  if (url.startsWith('/admin/content/faqs')) return ['/faqs'];
  const folder = url.startsWith('/admin/devices') ? '/sell/' : url.startsWith('/admin/content/blogs') ? '/blog/' : '';
  return folder && slug ? [slug, ...oldSlugs].map((name) => folder + name).concat(folder === '/blog/' ? '/blog' : '/sell-your-phone') : [];
}

export function refreshAfterSave({ method = 'get', url = '', headers }: InternalAxiosRequestConfig, saved?: Saved) {
  if (method.toLowerCase() === 'get' || !SHOWN.test(url) || url.endsWith('/upload-image')) return;
  fetch('/api/refresh', {
    method: 'POST',
    keepalive: true, // still sent if they leave the page
    headers: { 'Content-Type': 'application/json', Authorization: String(headers.Authorization || '') },
    body: JSON.stringify({ paths: pathsOf(url, saved) }),
  }).catch(() => undefined);
}
