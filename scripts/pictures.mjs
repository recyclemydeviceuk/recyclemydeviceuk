/**
 * Makes smaller copies of the website's own pictures, so a phone doesn't download one meant for a big screen.
 *   npm run pictures          after adding or replacing a picture (needs cwebp: brew install webp)
 *
 * /devices/iphone-15.webp gets /devices/w160/iphone-15.webp and so on. Browsers keep pictures for a year, so give a
 * replacement a new file name.
 */
import { execFile, execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { availableParallelism } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const PUBLIC = join(ROOT, 'public');
const WIDTHS = { devices: [160, 320, 480], images: [320, 480, 640, 960, 1280] };

const picturesIn = (folder) =>
  readdirSync(join(PUBLIC, folder), { recursive: true })
    .map((name) => `/${folder}/${name}`)
    .filter((path) => path.endsWith('.webp') && !/\/w\d+\//.test(path))
    .sort();

const sizeOf = (path) => {
  const text = execFileSync('webpinfo', ['-summary', join(PUBLIC, path)], { encoding: 'utf8' });
  return [Number(text.match(/(?:Canvas size|Width:)\s*(\d+)/)[1]), Number(text.match(/(?:Canvas size\s*\d+ x|Height:)\s*(\d+)/)[1])];
};

const run = promisify(execFile);
const sizes = {};
const wantedCopies = [];
for (const [folder, widths] of Object.entries(WIDTHS)) {
  for (const path of picturesIn(folder)) {
    const [width, height] = sizeOf(path);
    if (folder === 'images') sizes[path] = [width, height];
    else if (width !== 800 || height !== 800) throw new Error(`${path} must be 800 x 800, like the other phones`);
    for (const wanted of widths.filter((each) => each < width)) {
      const copy = join(PUBLIC, path.replace(`/${folder}/`, `/${folder}/w${wanted}/`));
      if (existsSync(copy) && statSync(copy).mtimeMs >= statSync(join(PUBLIC, path)).mtimeMs) continue;
      mkdirSync(dirname(copy), { recursive: true });
      wantedCopies.push(['-quiet', '-q', '78', '-m', '6', '-resize', String(wanted), '0', join(PUBLIC, path), '-o', copy]);
    }
  }
}

const made = wantedCopies.length;
const worker = async () => {
  while (wantedCopies.length > 0) await run('cwebp', wantedCopies.pop());
};
await Promise.all(Array.from({ length: Math.max(1, availableParallelism() - 2) }, worker));

writeFileSync(join(ROOT, 'src/data/pictureSizes.json'), `{\n${Object.entries(sizes).map(([path, size]) => `  ${JSON.stringify(path)}: ${JSON.stringify(size)}`).join(',\n')}\n}\n`);
console.log(`${made} smaller copies made`);
