const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { fileURLToPath, pathToFileURL } = require('node:url');
const { JSDOM } = require('jsdom');
const { buildSync } = require('esbuild');

const site = path.resolve(__dirname, '../_site');
const index = pathToFileURL(path.join(site, 'index.html'));
const pages = new Map();
for (const name of fs.readdirSync(site).filter(name => name.endsWith('.html'))) {
  const url = new URL(name, index);
  const dom = new JSDOM(fs.readFileSync(url, 'utf8'), { url: url.href });
  const doc = dom.window.document;
  const links = [];
  for (const element of doc.querySelectorAll('a[href], link[href], [src]')) {
    const target = new URL(element.getAttribute('src') ?? element.getAttribute('href'), url);
    if (target.protocol !== 'file:') continue;
    const filename = fileURLToPath(target);
    assert(filename.startsWith(site + path.sep) && fs.statSync(filename, { throwIfNoEntry: false })?.isFile(),
      `${name} links to missing or non-portable file ${filename}`);
    if (filename.endsWith('.html')) links.push(target);
  }
  pages.set(url.pathname, { links, ids: new Set(Array.from(doc.querySelectorAll('[id]'), el => el.id)) });
  dom.window.close();
}
assert(pages.has(index.pathname), 'Missing index.html');
for (const [page, { links }] of pages) {
  for (const target of links) {
    if (target.hash) assert(pages.get(target.pathname)?.ids.has(decodeURIComponent(target.hash.slice(1))),
      `${page} links to missing fragment ${target.href}`);
  }
}

const reachable = new Set([index.pathname]);
for (const page of reachable) {
  for (const target of pages.get(page).links) reachable.add(target.pathname);
}
for (const name of fs.readdirSync(path.resolve(__dirname, '../src/pages'))) {
  if (name.endsWith('.html')) {
    assert(reachable.has(new URL(name, index).pathname), `${name} is unreachable from index.html`);
  }
}

// Exercise the browser loader against the generated file:// script copies.
async function checkOffline() {
  const { window } = new JSDOM('', { url: index.href, resources: 'usable', runScripts: 'dangerously' });
  try {
    window.Response = Response;
    const bundle = buildSync({
      entryPoints: [path.resolve(__dirname, '../src/utils/assets.ts')],
      bundle: true, write: false, format: 'iife', globalName: 'assets'
    });
    const script = window.document.createElement('script');
    script.textContent = bundle.outputFiles[0].text;
    window.document.head.append(script);
    const files = ['ptb.csv', 'listcrc.csv', ...fs.readdirSync(path.join(site, 'hex')).map(name => 'hex/' + name)];
    for (const file of files) {
      const response = await window.assets.fetchAsset('./' + file);
      assert(Buffer.from(await response.arrayBuffer()).equals(fs.readFileSync(path.join(site, file))), file);
    }
    console.log(`Checked links on ${pages.size} pages and ${files.length} offline assets.`);
  } finally {
    window.close();
  }
}
checkOffline().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
