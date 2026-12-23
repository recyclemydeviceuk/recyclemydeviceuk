/**
 * Runs the built site the way Vercel does: redirects, then files, then rewrites and the functions in api/.
 *   npm run build && npm run preview          http://localhost:4173
 * Set BACKEND_URL to use another API, for example http://localhost:5099
 */
import { readFile, stat } from 'node:fs/promises';
import { createServer } from 'node:http';
import { extname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = resolve(fileURLToPath(new URL('../..', import.meta.url)));
const DIST = join(ROOT, 'dist');
const PORT = Number(process.env.PORT || 4173);
const { redirects, rewrites, headers } = JSON.parse(await readFile(join(ROOT, 'vercel.json'), 'utf8'));
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.xml': 'application/xml', '.txt': 'text/plain', '.ico': 'image/x-icon', '.woff2': 'font/woff2' };

/** "/sell/:slug" as a pattern, with the names of its parts. */
function matcher(source) {
  const names = [];
  const pattern = source
    .replace(/:(\w+)(\([^)]*\))?(\*)?|\((?!\?)/g, (whole, name, own, many) => {
      if (!name) return names.push(String(names.length)) && '(';
      names.push(name);
      return own || (many ? '(.*)' : '([^/]+)');
    })
    .replace(/\.(?!\*|\+)/g, '\\.');
  const test = new RegExp(`^${pattern}/?$`);
  return (path) => {
    const found = path.match(test);
    return found && Object.fromEntries(names.map((name, index) => [name, found[index + 1] || '']));
  };
}
const compile = (rules) => rules.map((rule) => ({ ...rule, match: matcher(rule.source) }));
const [moves, routes, extras] = [redirects, rewrites, headers].map(compile);

async function file(path) {
  if (path.includes('..')) return null;
  for (const name of [path, `${path}.html`]) {
    const full = join(DIST, name);
    if (await stat(full).then((entry) => entry.isFile(), () => false)) return full;
  }
  return null;
}

createServer(async (request, response) => {
  const url = new URL(request.url, `http://localhost:${PORT}`);
  let path = decodeURIComponent(url.pathname);
  response.status = (code) => ((response.statusCode = code), response);
  response.send = (body) => response.end(body);
  response.json = (body) => (response.setHeader('Content-Type', 'application/json; charset=utf-8'), response.end(JSON.stringify(body)));
  response.redirect = (code, to) => (response.writeHead(code, { Location: to }), response.end());

  const move = moves.find((rule) => rule.match(path));
  if (move) return response.redirect(308, move.destination);
  for (const rule of extras) if (!rule.has && rule.match(path)) rule.headers.forEach(({ key, value }) => response.setHeader(key, value));

  let found = path === '/' ? await file('index') : await file(path);
  if (!found && !path.startsWith('/api/')) {
    const route = routes.find((rule) => rule.match(path));
    if (route) {
      const parts = route.match(path);
      const target = new URL(route.destination.replace(/:(\w+)\*?/g, (_, name) => encodeURIComponent(parts[name] ?? '').replace(/%2F/g, '/')), url);
      target.searchParams.forEach((value, key) => url.searchParams.set(key, value));
      path = target.pathname;
      found = await file(path);
    }
  }
  if (found) {
    response.setHeader('Content-Type', TYPES[extname(found)] || 'application/octet-stream');
    return response.end(await readFile(found));
  }
  if (/^\/api\/[a-z]+$/.test(path)) {
    let body = '';
    for await (const part of request) body += part;
    request.query = Object.fromEntries(url.searchParams);
    request.body = body ? JSON.parse(body) : undefined;
    const { default: handler } = await import(pathToFileURL(join(ROOT, `${path}.js`)).href);
    return handler(request, response);
  }
  response.setHeader('Content-Type', TYPES['.html']);
  response.status(404).end(await readFile(join(DIST, '404.html')));
}).listen(PORT, () => console.log(`http://localhost:${PORT}`));
