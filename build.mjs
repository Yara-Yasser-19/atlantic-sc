import fs from 'fs';
const SRC = '/workspace/atlantic';
const html = fs.readFileSync(SRC + '/index.html', 'utf8');
const css = fs.readFileSync(SRC + '/styles.css', 'utf8');
const js = fs.readFileSync(SRC + '/app.js', 'utf8');
const crest = 'data:image/png;base64,' + fs.readFileSync(SRC + '/assets/crest.png').toString('base64');
const icon = 'data:image/png;base64,' + fs.readFileSync(SRC + '/assets/crest_small.png').toString('base64');

let out = html
  .replace('<link rel="stylesheet" href="styles.css">', '<style>\n' + css + '\n</style>')
  .replace('<script src="app.js"></script>', '<script>\n' + js + '\n</script>')
  .replace(/<link rel="manifest"[^>]*>\n?/, '')
  .replace(/url\(crest\.png\)/g, 'url(' + crest + ')')
  .replace(/href="assets\/crest.png"/g, 'href="' + icon + '"');

fs.mkdirSync(SRC + '/dist', { recursive: true });
fs.writeFileSync(SRC + '/dist/index.html', out);
console.log('dist/index.html bytes', out.length);
