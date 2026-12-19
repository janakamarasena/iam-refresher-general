// The DOM tests use the standalone copy. Verify the online page ships
// the same application, curriculum, styles and share metadata before using it.
const fs = require('node:fs');
const assert = require('node:assert/strict');
const read = file => fs.readFileSync('dist/' + file, 'utf8');
const html = read('index.html');
const firstKB = Buffer.from(html).subarray(0, 1024).toString();
const url = 'https://iam-refresher.byj3k.xyz/';
const image = url + 'iam-refresher-atlas.jpg';
for (const field of ['title', 'description', 'url', 'image', 'type']) {
  assert(firstKB.includes('property="og:' + field + '" content="'), 'Late or missing og:' + field);
}
assert(firstKB.includes('property="og:image" content="' + image + '"'));
assert(firstKB.includes('property="og:url" content="' + url + '"'));
assert(html.includes('name="twitter:image" content="' + image + '"'));
assert(html.includes('rel="canonical" href="' + url + '"'));
assert(fs.readFileSync('dist/' + new URL(image).pathname.slice(1)).readUInt16BE() === 0xffd8);
assert(fs.statSync('dist/favicon.ico').size > 0);

function readBuild() {
  if (html.includes('<script id="curriculum"')) return html;
  assert(Buffer.byteLength(html) < 32768, 'Keep the hosted HTML compact');
  assert(firstKB.includes('<title>') && html.substring(0,4096).includes('</head>'));
  assert(html.includes('data-file="iam-refresher-general.html"'));
  if (fs.existsSync('dist/_redirects')) assert.doesNotMatch(read('_redirects'), /^\/library\/?\s/m);
  assert(html.includes('property="og:locale" content="en_US"'));
  const schema = JSON.parse(html.match(/<script type="application\/ld\+json">(.+?)<\/script>/)[1]);
  assert.equal(schema['@type'], 'WebSite');
  assert.equal(schema.url, url);
  assert.equal(schema.image, image);
  assert(html.includes('rel="icon" type="image/svg+xml" sizes="any" href="favicon.svg"'));
  assert.equal(read('favicon.svg'), fs.readFileSync('brand-icon.svg', 'utf8'));
  assert(html.includes('rel="manifest" href="site.webmanifest"'));
  const manifest = JSON.parse(read('site.webmanifest'));
  assert.equal(manifest.start_url, './');
  assert.deepEqual(manifest.icons.map(icon => icon.sizes), ['192x192', '512x512']);
  for (const [name, size] of [['favicon-32x32.png', 32], ['apple-touch-icon.png', 180],
                             ...manifest.icons.map(icon => [icon.src, parseInt(icon.sizes, 10)])]) {
    if (size < 192) assert(html.includes(`sizes="${size}x${size}" href="${name}"`));
    const bytes = fs.readFileSync('dist/' + name);
    assert.equal(bytes.readUInt32BE(0), 0x89504e47);
    assert.deepEqual([bytes.readUInt32BE(16), bytes.readUInt32BE(20)], [size, size]);
  }
  const offline = read('iam-refresher-general.html');
  const hero = 'iam-fingerprint.png';
  const visibleMarkup = html.replace(/<noscript>[\s\S]*?<\/noscript>/g, '');
  assert(visibleMarkup.includes('<div id="art"><img class="art" src="' + hero + '"'));
  assert(!offline.includes('src="' + hero + '"'), 'Offline artwork must be self-contained');
  const png = fs.readFileSync('dist/' + hero);
  assert.equal(png.readUInt32BE(0), 0x89504e47);
  assert.deepEqual([png.readUInt32BE(16), png.readUInt32BE(20)], [1240, 530]);
  for (const src of [image, url + hero]) {
    assert(read('sitemap.xml').includes('<image:loc>' + src + '</image:loc>'));
  }
  const css = read(html.match(/rel="stylesheet" href="(library-[a-f0-9]+\.css)"/)[1]);
  const js = read(html.match(/<script src="(library-[a-f0-9]+\.js)"/)[1]);
  new (require('node:vm').Script)(js);
  const data = offline.match(/<script id="curriculum" type="application\/json">([^\n]+)<\/script>/)[1];
  const code = offline.split("const DATA=JSON.parse(document.getElementById('curriculum').textContent);\n")[1].split('\n</script>')[0];
  assert(read('sitemap.xml').includes('<loc>' + url + '</loc>'));
  assert(read('robots.txt').includes('Sitemap: ' + url + 'sitemap.xml'));
  assert(offline.includes('<style>\n' + css + '\n</style>'), 'Online and offline CSS differ');
  assert(js === "'use strict';\nconst DATA=" + data + ';\n' + code, 'Online and offline library differ');
  assert(html.split('<link rel="icon"')[0] === offline.split('<link rel="icon"')[0]);
  console.log('Hosted preview PASS: early metadata, image, compact HTML and offline parity.');
  return offline;
}
module.exports = readBuild();
