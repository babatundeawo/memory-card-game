// Build script. Runs inside GitHub Actions (no one needs to run it by hand).
// 1. Copies src/ to dist/
// 2. Copies the self-hosted font
// 3. Renders PNG icons and the social image from the SVG sources
// 4. Stamps the service worker with a unique build id and fills in the base path
// 5. Validates the manifest, icons and service worker

import { cp, mkdir, readFile, writeFile, rm, access } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const src = join(root, 'src');
const dist = join(root, 'dist');

const repoName = (process.env.GITHUB_REPOSITORY || 'babatundeawo/memory-card-game').split('/')[1];
const base = process.env.BASE_PATH || (repoName.endsWith('.github.io') ? '/' : `/${repoName}/`);
const buildId = (process.env.GITHUB_SHA || String(Date.now())).slice(0, 12);

const fail = (message) => {
  console.error(`::error::${message}`);
  process.exit(1);
};
const exists = (path) => access(path).then(() => true, () => false);

await rm(dist, { recursive: true, force: true });
await mkdir(dist, { recursive: true });
await cp(src, dist, { recursive: true });

// Font (Fredoka, SIL Open Font License), self-hosted
await mkdir(join(dist, 'fonts'), { recursive: true });
const fontSrc = join(root, 'node_modules/@fontsource-variable/fredoka/files/fredoka-latin-wght-normal.woff2');
if (!(await exists(fontSrc))) fail('Font file not found. Run npm install first.');
await cp(fontSrc, join(dist, 'fonts/fredoka.woff2'));

// Icons
const icons = join(dist, 'icons');
const render = (input, output, size) =>
  sharp(join(src, 'icons', input), { density: 384 })
    .resize(size, size)
    .png({ compressionLevel: 9 })
    .toFile(join(icons, output));

await Promise.all([
  render('icon.svg', 'icon-192.png', 192),
  render('icon.svg', 'icon-512.png', 512),
  render('icon-maskable.svg', 'icon-maskable-512.png', 512),
  render('icon.svg', 'apple-touch-icon.png', 180),
  render('icon.svg', 'favicon-32.png', 32),
  sharp(join(src, 'icons/og.svg'), { density: 192 })
    .resize(1200, 630)
    .png({ compressionLevel: 9 })
    .toFile(join(dist, 'og.png'))
]);

// Base path in files that cannot use relative links (404 page is served from any depth)
const notFound = join(dist, '404.html');
await writeFile(notFound, (await readFile(notFound, 'utf8')).replaceAll('__BASE__', base));

// Service worker build stamp
const swPath = join(dist, 'sw.js');
const sw = await readFile(swPath, 'utf8');
if (!sw.includes('__BUILD__')) fail('sw.js is missing the __BUILD__ marker.');
await writeFile(swPath, sw.replaceAll('__BUILD__', buildId));

// Validation
const manifest = JSON.parse(await readFile(join(dist, 'manifest.webmanifest'), 'utf8'));
for (const key of ['name', 'short_name', 'start_url', 'scope', 'display', 'icons']) {
  if (!manifest[key]) fail(`manifest.webmanifest is missing "${key}".`);
}
for (const icon of manifest.icons) {
  if (!(await exists(join(dist, icon.src)))) fail(`Manifest icon not found: ${icon.src}`);
}
const swText = await readFile(swPath, 'utf8');
const shell = [...swText.matchAll(/^\s*'([^']+)',?\s*$/gm)].map((m) => m[1]);
for (const file of shell) {
  const target = file === './' ? 'index.html' : file;
  if (!(await exists(join(dist, target)))) fail(`Service worker precache file not found: ${file}`);
}
for (const required of ['index.html', 'offline.html', '404.html', 'og.png', 'robots.txt', 'sitemap.xml']) {
  if (!(await exists(join(dist, required)))) fail(`Missing required output: ${required}`);
}

console.log(`Build OK. base=${base} build=${buildId} precached=${shell.length} files`);
