# Puts brand/mark.html into the pages and rebuilds the tab icon (only the L and the I: the rest cannot be read that small).  python3 apply.py
import re, json, os
R = os.path.dirname(os.path.abspath(__file__)) + '/../'; mark = open(R + 'brand/mark.html').read()
for f in ('index.html', 'writing.html'): s = open(R + 'public/' + f).read(); open(R + 'public/' + f, 'w').write(re.sub(r'<svg class="sig".*?</svg>', lambda m: mark, s, count=1, flags=re.S))
S = json.load(open(R + 'brand/signature.json'))['strokes']; line = lambda s: 'M' + 'L'.join(f'{x:.0f} {y:.0f}' for x, y, *_ in s[::8] + s[-1:]); x0 = min(p[0] for p in S[2])
open(R + 'public/favicon.svg', 'w').write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 1000"><rect width="1000" height="1000" rx="220" fill="#0B5D43"/><g fill="none" stroke="#fff" stroke-width="58" stroke-linecap="round" stroke-linejoin="round" transform="translate(110 120)"><path d="{line([(p[0]*.62, p[1]) for p in S[0]])}"/><path d="{line([(p[0]-x0+290, p[1]) for p in S[2]])}"/></g></svg>')
