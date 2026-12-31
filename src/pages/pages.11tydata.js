const stylesheets = { 'bw.html': 'bw.css', 'dbwrite.html': 'style.css' };

module.exports = {
  eleventyComputed: {
    description: (data) => data.description,
    title: (data) => data.title,
    stylesheet: (data) => stylesheets[data.page.inputPath.split('/').pop()] || 'style.css',
    image: (data) => data.image,
    mathSolver: (data) => data.mathSolver || ['zl.html', 'pt.html', 'roul.html'].includes(data.page.inputPath.split('/').pop()),
    script: (data) => {
      const file = data.page.inputPath.split('/').pop();
      const scripts = { atmega: 'atmega.js', bpatcher: 'bpatcher.js', bw: 'bally.js', dbwrite: 'dbwrite.js', druck: 'druck.js', game: 'game.js', isp: 'isp.js', st25code: 'st25code.js', pt: 'pt.js', readout: 'readout.js', roul: 'roul.js', sound: 'sound.js', soundeditor: 'soundeditor.js', splitter: 'splitter.js', st25date: 'st25date.js', teileliste: 'teileliste.js', tk: 'tk.js', zl: 'zl.js', zlk: 'zlk.js', zlnr: 'zlnr.js' };
      if (['foul.html', 'system_error.html', 'crown_error.html', 'st25error.html', 'st25service.html'].includes(file)) {
        return 'referenceSearch.js';
      }
      return scripts[file.replace('.html', '')];
    },
    permalink: (data) => {
      const fileName = data.page.inputPath.split('/').pop();
      if (fileName === 'sitemap.xml.njk') return 'sitemap.xml';
      if (fileName === 'robots.txt.njk') return 'robots.txt';
      return fileName;
    }
  }
};
