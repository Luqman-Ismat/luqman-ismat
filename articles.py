# Builds the blog from content/articles.json: one page per article in public/blog/<slug>/ and public/articles.json (list, length, full text) for the search.  python3 articles.py
import json, re, os, html, shutil
os.chdir(os.path.dirname(os.path.abspath(__file__))); A = json.load(open('content/articles.json')); e = lambda s: html.escape(s, quote=True)
W = open('public/writing.html').read(); HEAD = W[W.index('<header class="bar">'):W.index('</header>') + 9]; HEAD = re.sub(r'(href|src)="(?!#|https?:)', r'\1="../../', HEAD)
MONTHS = 'January February March April May June July August September October November December'.split()
def day(d): return f"{MONTHS[int(d[5:7]) - 1]} {int(d[8:10])}, {d[:4]}" if d else 'From the archive'
def ident(t): return re.sub(r'[^a-z0-9]+', '-', t.lower()).strip('-')[:60].strip('-')
def prose(ps): # lines that open with a bullet or a number become one list
    out, li, kind = [], [], ['ul']
    def flush():
        if li: out.append(f'<{kind[0]}>' + ''.join(f'<li>{e(x)}</li>' for x in li) + f'</{kind[0]}>'); li.clear()
    for p in ps:
        for q in p.split('\n'):
            q = q.strip()
            m = re.match(r'^(?:[•\-]|(\d+)\.)\s+(.*)', q)
            if m:
                k = 'ol' if m[1] else 'ul'
                if k != kind[0] or m[1] == '1': flush()
                kind[0] = k; li.append(m[2])
            elif q: flush(); out.append(f'<p>{e(q)}</p>')
    flush(); return '\n'.join(out)
index = []
for a in A:
    t = re.sub(r'\s+', ' ', ' '.join(s for x in a['sections'] for s in [x['title'], *x['content']])); a['min'] = max(1, round(len(t.split()) / 220))
    index.append({k: a[k] for k in ('slug', 'title', 'about', 'topic', 'date', 'min')} | {'text': t})
def row(a): return f'<li><a href="../{a["slug"]}/"><span class="mono">{e(a["topic"])}</span><span class="t">{e(a["title"])}</span><span class="mono">{a["min"]} min</span><span class="a">{e(a["about"])}</span></a></li>'
shutil.rmtree('public/blog', ignore_errors=True)
for i, a in enumerate(A):
    rest = A[i + 1:] + A[:i]; more = ([b for b in rest if b['topic'] == a['topic']] + [b for b in rest if b['topic'] != a['topic']])[:3]; ids = [f"{ident(s['title'])}" for s in a['sections']]
    toc = ''.join(f'<li><a href="#{n}">{e(s["title"])}</a></li>' for n, s in zip(ids, a['sections']))
    body = '\n'.join(f'<section id="{n}"><h2>{e(s["title"])}</h2>\n{prose(s["content"])}</section>' for n, s in zip(ids, a['sections']))
    if a['sources']: body += '\n<section id="references"><h2>References</h2><ul class="refs">' + ''.join(f'<li><a href="{e(s["url"])}" rel="noopener">{e(s["title"])}</a></li>' for s in a['sources']) + '</ul></section>'
    os.makedirs(f"public/blog/{a['slug']}"); open(f"public/blog/{a['slug']}/index.html", 'w').write(f'''<!doctype html>
<html lang="en" data-tone="frost">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{e(a['title'])}, Luqman Ismat</title><meta name="description" content="{e(a['about'])}"><meta name="robots" content="noindex">
<script>(function(d,q){{d.classList.add('js');if(q.has('still')||matchMedia('(prefers-reduced-motion:reduce)').matches)d.classList.add('calm')}})(document.documentElement,new URLSearchParams(location.search))</script>
<link rel="icon" href="../../favicon.svg"><link rel="preload" href="../../fonts/big-shoulders-latin.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="../../bg/bg.css"><link rel="stylesheet" href="../../site.css">
</head>
<body class="inner">
<a class="skip" href="#text">Skip to the article</a>
<div class="backdrop" aria-hidden="true"><canvas id="bg"></canvas></div><i class="read" aria-hidden="true"></i>
{HEAD}
<main id="top">
<article class="page" data-tone-to="frost" data-motif="plan">
  <header class="art"><p class="mono"><a href="../../writing.html">Writing</a><a href="../../writing.html?topic={e(a['topic']).replace(' ', '%20')}">{e(a['topic'])}</a></p>
    <h1>{e(a['title'])}</h1><p class="lede">{e(a['about'])}</p>
    <p class="mono by">{f'<time datetime="{a["date"]}">{day(a["date"])}</time>' if a['date'] else f'<span>{day("")}</span>'}<span>{a['min']} min read</span></p></header>
  <div class="read-grid"><nav class="toc" aria-label="In this article"><ol>{toc}</ol></nav>
  <div class="text" id="text">
{body}
  </div></div>
  <section class="more"><h2>Read next</h2><ol class="posts">{''.join(map(row, more))}</ol></section>
</article>
</main>
<script src="../../bg/bg.js"></script><script src="../../bg/alive.js"></script><script type="module" src="../../site.js"></script>
</body>
</html>
''')
json.dump(index, open('public/articles.json', 'w'), ensure_ascii=False); print(len(A), 'articles')
