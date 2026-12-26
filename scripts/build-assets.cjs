const esbuild = require('esbuild');
const path = require('node:path');
const sass = require('sass');
const fs = require('node:fs');
const { execFileSync } = require('node:child_process');

const root = path.resolve(__dirname, '..');
const outputDir = path.join(root, '_site');

// esbuild strips types without checking them.
execFileSync(process.execPath, [
  require.resolve('typescript/bin/tsc'), '--noEmit', '--project', path.join(root, 'tsconfig.json')
], { stdio: 'inherit' });

// Browsers block module scripts on file:// pages. Build one classic script per
// page, so the downloaded site also works when opened from disk.
const pageScripts = new Set();
for (const file of fs.readdirSync(outputDir).filter(name => name.endsWith('.html'))) {
  const html = fs.readFileSync(path.join(outputDir, file), 'utf8');
  for (const [, script] of html.matchAll(/<script defer src="([^"]+)\.js">/g)) pageScripts.add(script);
}
if (!pageScripts.size) throw new Error('No page scripts found');
const bufferPath = require.resolve('buffer/');
const bundled = esbuild.build({
  entryPoints: [...pageScripts].map(name => path.join(root, `src/${name}.ts`)),
  bundle: true,
  format: 'iife',
  platform: 'browser',
  target: 'es2022',
  outdir: outputDir,
  inject: [path.join(__dirname, 'browser-buffer.mjs')],
  alias: {
    crc: path.join(root, 'node_modules/crc/cjs-default-unwrap/index.js'),
    events: require.resolve('events/'),
    stream: require.resolve('stream-browserify')
  },
  plugins: [{
    name: 'buffer',
    // Lets esbuild drop the injected polyfill from pages that do not use it.
    setup: build => build.onResolve({ filter: /^buffer\/?$/ }, () => ({ path: bufferPath, sideEffects: false }))
  }],
  logLevel: 'warning'
});
bundled.catch(() => { process.exitCode = 1; });

// Script copies of files the tools load at runtime, see src/utils/assets.ts.
const offlineFiles = ['ptb.csv', 'listcrc.tsv',
  ...fs.readdirSync(path.join(outputDir, 'hex')).map(name => `hex/${name}`)];
for (const name of offlineFiles) {
  const data = fs.readFileSync(path.join(outputDir, name)).toString('base64');
  const target = path.join(outputDir, 'offline', `${name}.js`);
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.writeFileSync(target, `(window.offlineFiles ??= {})[${JSON.stringify(name)}] = "${data}";\n`);
}

for (const stylesheet of ['style', 'db', 'bw']) {
  const result = sass.compile(path.join(root, `src/${stylesheet}.scss`), {
    loadPaths: [path.join(root, 'node_modules')],
    style: 'expanded'
  });
  fs.writeFileSync(path.join(outputDir, `${stylesheet}.css`), result.css);
}
