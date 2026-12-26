// Writes dist/, the folder that is deployed: public/ with the live addresses (/blog, /blog/<slug>), search and share tags, sitemap and a 404 page.  node dist.mjs
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, posix, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
const ROOT = dirname(fileURLToPath(import.meta.url)), IN = join(ROOT, 'public'), OUT = join(ROOT, 'dist'), ORIGIN = 'https://www.luqmanismat.com', LIMIT = 25 * 1024 * 1024, bad = [];
const list = JSON.parse(readFileSync(join(ROOT, 'content/articles.json'), 'utf8')), esc = s => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;'), walk = d => readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(join(d, e.name)) : [join(d, e.name)]);
const address = p => { p = '/' + p.replace(/^\//, ''); return p === '/writing.html' ? '/blog' : p.replace(/\/(index\.html)?$/, '') || '/'; };

rmSync(OUT, { recursive: true, force: true }); mkdirSync(OUT);
cpSync(IN, OUT, { recursive: true, filter: f => !/\.DS_Store$|\.html$/.test(f) });
const js = readFileSync(join(IN, 'site.js'), 'utf8'), put = [['blog/${a.slug}/"', 'blog/${a.slug}"'], ['${BASE}writing.html?', '${BASE}blog?']]; for (const [a] of put) if (js.split(a).length !== 2) bad.push(`site.js: ${a} not found once`);
writeFileSync(join(OUT, 'site.js'), put.reduce((s, [a, b]) => s.replace(a, () => b), js));

const person = { '@type': 'Person', '@id': ORIGIN + '/#person', name: 'Luqman Ismat', url: ORIGIN + '/', jobTitle: 'Project Engineer', address: { '@type': 'PostalAddress', addressLocality: 'Houston', addressRegion: 'TX', addressCountry: 'US' }, alumniOf: { '@type': 'CollegeOrUniversity', name: 'University of Houston' }, sameAs: ['https://www.linkedin.com/in/luqman-ismat/', 'https://github.com/Luqman-Ismat'] };
function page(from, to, at, extra) {
  let h = readFileSync(join(IN, from), 'utf8');
  h = h.replace(/<[a-z][^>]*>/gi, tag => tag.replace(/\s(href|src|action|poster)="([^"]*)"/g, (m, k, u) => { // every address from the root, so a page works wherever it is served
    if (/^([a-z]+:|\/\/|#)/i.test(u) || !u) return m; const [, path, rest] = /^([^?#]*)(.*)$/.exec(u), p = posix.join('/', posix.dirname(from), path); return ` ${k}="${/\.html$|\/$/.test(p) ? address(p) : p}${rest}"`; }));
  const title = /<title>([^<]*)/.exec(h)[1], about = /name="description" content="([^"]*)"/.exec(h)[1], robots = '<meta name="robots" content="noindex">'; if (!h.includes(robots)) bad.push(from + ': robots tag missing');
  const url = ORIGIN + (at === '/' ? '/' : at), ld = extra && JSON.stringify({ '@context': 'https://schema.org', ...extra }).replace(/</g, '\\u003c');
  if (at) h = h.replace(robots, () => `<link rel="canonical" href="${url}"><meta property="og:site_name" content="Luqman Ismat"><meta property="og:type" content="${at.startsWith('/blog/') ? 'article' : 'website'}"><meta property="og:url" content="${url}"><meta property="og:title" content="${title}"><meta property="og:description" content="${about}"><meta property="og:image" content="${ORIGIN}/assets/social.jpg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="The signature of Luqman Ismat in polished steel"><meta name="twitter:card" content="summary_large_image">${ld ? `<script type="application/ld+json">${ld}</script>` : ''}`);
  mkdirSync(dirname(join(OUT, to)), { recursive: true }); writeFileSync(join(OUT, to), h); return h;
}
page('index.html', 'index.html', '/', { '@graph': [person, { '@type': 'WebSite', '@id': ORIGIN + '/#site', name: 'Luqman Ismat', url: ORIGIN + '/' }] });
const shell = page('writing.html', 'blog.html', '/blog', { '@type': 'Blog', name: 'Writing by Luqman Ismat', url: ORIGIN + '/blog', author: person });
for (const a of list) page(`blog/${a.slug}/index.html`, `blog/${a.slug}.html`, `/blog/${a.slug}`, { '@type': 'BlogPosting', headline: a.title, description: a.about, url: `${ORIGIN}/blog/${a.slug}`, image: ORIGIN + '/assets/social.jpg', ...(a.date && { datePublished: a.date }), author: person });
writeFileSync(join(OUT, '404.html'), shell.replace(/<title>[^<]*/, '<title>Page not found, Luqman Ismat').replace(/<link rel="canonical".*$/m, '<meta name="robots" content="noindex">').replace(/<main id="top">[\s\S]*<\/main>/, '<main id="top"><section class="page" data-tone-to="frost" data-motif="route"><div class="head"><h1>No page here</h1><p>The address may be old. The articles and the resume are both on this site.</p></div><p class="all"><a href="/blog">Writing</a> &nbsp; <a href="/#resume">Resume</a></p></section></main>'));
const urls = [['/'], ['/blog', list[0].date], ...list.map(a => [`/blog/${a.slug}`, a.date])];
writeFileSync(join(OUT, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map(([u, d]) => `<url><loc>${ORIGIN}${u}</loc>${d ? `<lastmod>${d}</lastmod>` : ''}</url>`).join('\n')}\n</urlset>\n`);
writeFileSync(join(OUT, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${ORIGIN}/sitemap.xml\n`);

writeFileSync(join(ROOT, 'worker/sizes.json'), JSON.stringify(Object.fromEntries(readdirSync(join(OUT, 'assets/film')).map(f => [`/assets/film/${f}`, statSync(join(OUT, 'assets/film', f)).size])), null, 1)); // for the Range answers in worker/index.js

/* ---------- check what was written ---------- */
const files = walk(OUT), names = new Set(files.map(f => '/' + relative(OUT, f))), there = u => [u, u + '.html', posix.join(u, 'index.html')].some(x => names.has(x));
for (const f of files) {
  const n = relative(OUT, f), size = statSync(f).size; if (size > LIMIT) bad.push(`${n}: ${(size / 1048576).toFixed(1)} MiB, over Cloudflare's 25 MiB for one file`);
  if (!/\.(html|js|css|json|xml|txt)$|_headers|_redirects/.test(n)) continue; const s = readFileSync(f, 'utf8');
  for (const w of ['localhost', '/Users/', 'gmail.com', '832-', 'round-2', '\u2014', '\u2013']) if (s.includes(w)) bad.push(`${n}: contains "${w}"`);
  if (n.endsWith('.html')) for (const [, u] of s.matchAll(/<[a-z][^>]*?\s(?:href|src|action|poster)="(\/[^"?#]*)/gi)) if (!there(u)) bad.push(`${n}: ${u} leads nowhere`);
}
for (const m of readFileSync(join(IN, 'site.js'), 'utf8').matchAll(/NAMES = \[([^\]]*)/g)) for (const x of m[1].match(/\w+/g)) for (const q of ['', '-4k']) if (!names.has(`/assets/film/rest-${x}${q}.mp4`)) bad.push(`rest-${x}${q}.mp4 is not rendered yet`);
const soft = process.argv.includes('--draft'); console.log(`${files.length} files, ${(files.reduce((n, f) => n + statSync(f).size, 0) / 1048576).toFixed(1)} MiB`); if (bad.length) { console.error(bad.join('\n') + `\n${bad.length} problems. Do not deploy.`); if (!soft) process.exit(1); }
