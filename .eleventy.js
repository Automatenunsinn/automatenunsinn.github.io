const { execFileSync } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');
const { renderTeileTable } = require('./scripts/render-teile-table.cjs');

const root = __dirname;
const darkHtml = fs.readFileSync(path.join(root, 'src/dark.html'), 'utf8');
const teileTableHtml = renderTeileTable(
  fs.readFileSync(path.join(root, 'src/teile.tsv'), 'utf8')
);
const importMap = {
  imports: {
    crc: './vendor/crc.js',
    'crypto-js/core': './vendor/crypto-core.js',
    'crypto-js/md5': './vendor/crypto-md5.js',
    events: './vendor/events.js',
    'intel-hex': './vendor/intel-hex.js',
    jquery: './vendor/jquery.js',
    papaparse: './vendor/papaparse.js',
    stk500: './vendor/stk500.js',
    'stk500/lib/statics': './vendor/stk500-statics.js',
    buffer: './vendor/buffer.js'
  }
};

module.exports = function (eleventyConfig) {
  eleventyConfig.addWatchTarget('src/**/*.ts');
  eleventyConfig.addWatchTarget('src/**/*.scss');
  eleventyConfig.on('eleventy.after', () => {
    execFileSync(process.execPath, [path.join(root, 'scripts/build-assets.cjs')], { stdio: 'inherit' });
  });

  eleventyConfig.ignores.add('./src/pages/pages.11tydata.js');
  eleventyConfig.addCollection('htmlPages', (collectionApi) =>
    collectionApi.getFilteredByGlob('**/*.html')
  );
  eleventyConfig.addFilter('lastModified', (inputPath) => {
    try {
      const timestamp = execFileSync('git', ['log', '-1', '--format=%ct', '--', inputPath], {
        cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore']
      }).trim();
      if (timestamp) return new Date(Number(timestamp) * 1000);
    } catch {
      // Source archives may have no Git history.
    }
    return fs.statSync(path.resolve(root, inputPath)).mtime;
  });
  eleventyConfig.addFilter('isoDate', (date) => date.toISOString().replace(/\.\d{3}Z$/, 'Z'));
  for (const [dataName, filename] of [
    ['foulErrors', 'foul.csv'],
    ['systemErrors', 'system_error.csv'],
    ['st25Errors', 'st25error.csv'],
    ['st25ServiceSteps', 'st25service.csv']
  ]) {
    const sourcePath = `src/${filename}`;
    eleventyConfig.addGlobalData(dataName, () => {
      const result = require('papaparse').parse(
        fs.readFileSync(path.join(root, sourcePath), 'utf8'),
        { delimiter: ';', header: true, skipEmptyLines: true }
      );
      if (result.errors.length) throw new Error(`Invalid ${filename}: ${JSON.stringify(result.errors)}`);
      return result.data;
    });
    eleventyConfig.addPassthroughCopy({ [sourcePath]: filename });
  }

  for (const generation of [2, 3]) {
    const sourcePath = `src/zlk-v${generation}.csv`;
    eleventyConfig.addWatchTarget(sourcePath);
    eleventyConfig.addGlobalData(`zlkV${generation}Machines`, () => {
      const result = require('papaparse').parse(
        fs.readFileSync(path.join(root, sourcePath), 'utf8'),
        { delimiter: ';', skipEmptyLines: true }
      );
      if (result.errors.length || result.data.some(row =>
        row.length !== 2 || !row[0] || !/^0x[0-9A-F]{4}$/i.test(row[1])
      )) throw new Error(`Invalid ${sourcePath}`);
      return result.data;
    });
  }

  eleventyConfig.addPassthroughCopy({ 'public/img': 'img' });
  eleventyConfig.addPassthroughCopy({ 'public/hex': 'hex' });
  eleventyConfig.addPassthroughCopy({ 'public/favicon.ico': 'favicon.ico' });
  eleventyConfig.addPassthroughCopy({ 'public/favicon.png': 'favicon.png' });
  eleventyConfig.addPassthroughCopy({ 'public/manifest.json': 'manifest.json' });
  eleventyConfig.addPassthroughCopy({
    'public/googlef472134981b186d5.html': 'googlef472134981b186d5.html'
  });
  eleventyConfig.addPassthroughCopy({ 'src/sw.js': 'sw.js' });
  eleventyConfig.addPassthroughCopy({ 'src/listcrc.tsv': 'listcrc.tsv' });
  eleventyConfig.addPassthroughCopy({ 'src/ptb.csv': 'ptb.csv' });

  eleventyConfig.addTransform('site-shell', function (content) {
    if (!this.page.outputPath || !this.page.outputPath.endsWith('.html')) return content;

    content = content.replace(
      '<div id="table-container"></div>',
      `<div id="table-container">${teileTableHtml}</div>`
    );
    content = content.replace(
      /<script(?=[^>]*\bsrc=)(?![^>]*\btype=)/g,
      '<script type="module"'
    );
    if (/<script type="module"/.test(content)) {
      content = content.replace(
        /<head([^>]*)>/,
        `<head$1>\n<script type="importmap">${JSON.stringify(importMap)}</script>`
      );
    }
    return content.replace(/<head([^>]*)>/, `<head$1>\n${darkHtml}`);
  });

  return {
    dir: {
      input: 'src/pages',
      output: '_site',
      includes: '../_includes'
    },
    cleanOutputDir: true,
    templateFormats: ['html', 'njk'],
    htmlTemplateEngine: 'njk',
    markdownTemplateEngine: 'njk',
    dataTemplateEngine: 'njk'
  };
};
