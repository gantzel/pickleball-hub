// Builds the site into dist/. No dependencies: run `node build.mjs`.
import { createHash } from 'node:crypto';
import { cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';

const root = new URL('./', import.meta.url);
const read = (path) => readFile(new URL(path, root), 'utf8');
const escape = (text) =>
  String(text).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

// A new version of a file gets a new address, so browsers never mix old styles with new HTML.
const versioned = async (file) =>
  `${file}?v=${createHash('sha256').update(await read(`src/${file}`)).digest('hex').slice(0, 8)}`;

// A project only gets a link when visitors can reach it: https, and not a local address.
function publicUrl(value) {
  if (!value) return null;
  const url = new URL(value);
  const local = /^(localhost|127\.|0\.0\.0\.0|\[)|\.local(host)?$/.test(url.hostname);
  return url.protocol === 'https:' && !local ? url.href : null;
}

async function card(project, ownComputer) {
  const url = ownComputer ? project.url : publicUrl(project.url);
  const action = url
    ? `<a class="button" href="${escape(url)}">${escape(project.button)}</a>`
    : `<p class="status">${escape(project.comingSoon ?? 'Coming soon')}</p>`;
  if (!url) console.log(`${project.name}: no public URL yet, shown without a link`);
  return `
      <article class="card" style="--card: ${escape(project.background)}; --accent: ${escape(project.accent)}">
        <div class="art" aria-hidden="true">${(await read(`src/art/${project.art}`)).trim()}</div>
        <h2 class="font-${escape(project.font)}">${escape(project.name)}</h2>
        <p class="description">${escape(project.description)}</p>
        ${action}
      </article>`;
}

const { site, projects } = JSON.parse(await read('projects.json'));
const siteUrl = site.url ? site.url.replace(/\/?$/, '/') : '';
const values = {
  name: escape(site.name),
  description: escape(site.description),
  headline: site.headline.map((line) => `<span>${escape(line)}</span>`).join(' '),
  intro: escape(site.intro),
  social: siteUrl
    ? `<link rel="canonical" href="${escape(siteUrl)}">
  <meta property="og:url" content="${escape(siteUrl)}">
  <meta property="og:image" content="${escape(siteUrl)}og.png">
  <meta name="twitter:card" content="summary_large_image">`
    : '',
  styles: await versioned('styles.css'),
  layout: projects.length === 3 ? 'court--three' : 'court--grid',
  year: new Date().getFullYear(),
};

const template = await read('src/index.html');
async function page(ownComputer) {
  const cards = (await Promise.all(projects.map((project) => card(project, ownComputer)))).join('');
  // The manifest's scope is the hub alone, so every project opens in the default browser, not some inside the app.
  const extra = ownComputer
    ? '<meta name="robots" content="noindex">\n  <link rel="manifest" href="mac.webmanifest">'
    : '';
  return template.replace(/\{\{(\w+)\}\}/g, (_, key) => ({ ...values, cards, extra })[key]);
}

const dist = new URL('dist/', root);
await rm(dist, { recursive: true, force: true });
await mkdir(dist);
await writeFile(new URL('index.html', dist), await page(false));
// The same page for the owner's own computer, where local addresses work.
await writeFile(new URL('mac.html', dist), await page(true));
for (const item of ['styles.css', 'favicon.svg', 'apple-touch-icon.png', 'og.png', 'mac.webmanifest', 'icon-192.png', 'icon-512.png', 'fonts'])
  await cp(new URL(`src/${item}`, root), new URL(item, dist), { recursive: true });
console.log(`Built dist/ with ${projects.length} projects`);
