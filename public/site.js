const root = document.documentElement, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const still = root.classList.contains('calm'), esc = s => s.replace(/[&<>"]/g, c => `&#${c.charCodeAt()};`), BASE = new URL('.', import.meta.url).href;

// no graphics chip (WebGL is off): the page drops the costly layers so the film can still move
const soft = !document.createElement('canvas').getContext('webgl') || new URLSearchParams(location.search).has('soft'); root.classList.toggle('soft', soft);
if (soft && !still && matchMedia('(any-hover: hover)').matches) { // the same cross that bg.js draws, as small still pictures that are only moved
  const box = document.createElement('div'); box.className = 'cross'; box.innerHTML = '<i class="l"></i><i class="r"></i><i class="u"></i><i class="d"></i><b class="pl"></b><b class="pr"></b><b class="pd"></b><svg class="ticks"></svg>'; box.setAttribute('aria-hidden', 'true'); document.body.append(box);
  const [L, R, U, D, PL, PR, PD, tk] = box.children, at = (e, x, y) => { e.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`; }; let x = 0, y = 0, tx = 0, ty = 0, run = 0, last = 0;
  const size = () => { const g = 76 * clamp((innerWidth * innerHeight / 1296000) ** .35, .82, 1.5) / 8, h = Math.ceil(12 * g + 16); let p = 'M-7 0L0-7 7 0 0 7Z'; for (let i = 1; i < 13; i++) { const l = (i % 4 ? 3 : 6) * (1 - i / 16), z = 7 + i * g; p += `M${-z} ${-l}V${l}M${z} ${-l}V${l}M${-l} ${-z}H${l}M${-l} ${z}H${l}`; } tk.setAttribute('viewBox', `${-h} ${-h} ${2 * h} ${2 * h}`); tk.style.cssText = `width:${2 * h}px;height:${2 * h}px;margin:${-h}px`; tk.innerHTML = `<path d="${p}"/>`; };
  const move = n => { const e = 1 - Math.exp(-Math.min(.09, (n - last) / 1000) * 9); last = n; x += (tx - x) * e; y += (ty - y) * e; at(L, x - 7, y); at(R, x + 7, y); at(U, x, y - 7); at(D, x, y + 7); at(PL, 0, y); at(PR, 0, y); at(PD, x, 0); at(tk, x, y); run = Math.abs(tx - x) + Math.abs(ty - y) > .2 ? requestAnimationFrame(move) : 0; };
  size(); addEventListener('resize', size); addEventListener('pointermove', e => { if (e.pointerType === 'touch') return; tx = e.clientX; ty = e.clientY; if (!box.classList.contains('on')) { x = tx; y = ty; box.classList.add('on'); } if (!run) { last = performance.now() - 16; run = requestAnimationFrame(move); } }, { passive: true }); root.addEventListener('pointerleave', () => box.classList.remove('on'));
}
/* ---------- articles ---------- */
const TOPICS = ['Process engineering', 'EPC projects', 'AI and technology', 'Project management', 'Career'];
const month = d => d ? new Date(d + 'T12:00').toLocaleDateString('en-US', { month: 'short', year: 'numeric' }) : 'Archive';
const lit = (s, words) => { const h = esc(s); return words.length ? h.replace(RegExp(`(${words.map(w => esc(w).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})`, 'gi'), '<mark>$1</mark>') : h; };
const row = (a, words = [], about = a.about) => `<li><a href="${BASE}blog/${a.slug}/"><span class="mono">${month(a.date)}</span><span class="t">${lit(a.title, words)}</span><span class="mono">${a.min} min</span><span class="a">${lit(about, words)}</span></a></li>`;
const link = (t, n) => `<a href="${BASE}writing.html?topic=${encodeURIComponent(t)}">${t}<sup>${n}</sup></a>`;
async function writing() {
  const home = $('#posts'); if (!home && !$('#q')) return; const all = await fetch(BASE + 'articles.json').then(r => r.json());
  if (home) { home.innerHTML = all.slice(0, 5).map(a => row(a)).join(''); $('#topics').innerHTML = TOPICS.map(t => link(t, all.filter(a => a.topic === t).length)).join(''); return; }
  const q = $('#q'), sort = $('#sort'), u = new URLSearchParams(location.search), on = { topic: TOPICS.includes(u.get('topic')) ? u.get('topic') : '', year: u.get('year') || '' }; q.value = u.get('q') || ''; if ([...sort.options].some(o => o.value === u.get('sort'))) sort.value = u.get('sort');
  const years = [...new Set(all.map(a => a.date.slice(0, 4) || 'Archive'))], yr = a => a.date.slice(0, 4) || 'Archive', short = { short: (a, b) => a.min - b.min, old: (a, b) => (a.date || '0').localeCompare(b.date || '0'), new: (a, b) => b.date.localeCompare(a.date) };
  const hay = new Map(all.map(a => [a, `${a.title} ${a.about} ${a.topic} ${a.text}`.toLowerCase()]));
  const near = (a, words) => { // where the words stand in the text, when the title and summary do not show them
    if (!words.length || words.every(w => `${a.title} ${a.about}`.toLowerCase().includes(w))) return a.about; const i = a.text.toLowerCase().indexOf(words.find(w => !`${a.title} ${a.about}`.toLowerCase().includes(w))); if (i < 0) return a.about;
    const s = a.text.lastIndexOf(' ', Math.max(0, i - 70)) + 1; return `${s > 1 ? '... ' : ''}${a.text.slice(s, a.text.indexOf(' ', i + 110) + 1 || undefined).trim()} ...`; };
  function show() {
    const words = q.value.toLowerCase().split(/\s+/).filter(Boolean), found = all.filter(a => words.every(w => hay.get(a).includes(w))), fit = (a, skip) => (skip === 'topic' || !on.topic || a.topic === on.topic) && (skip === 'year' || !on.year || yr(a) === on.year), list = found.filter(a => fit(a));
    const chips = (el, k, vals, of) => { const pool = found.filter(a => fit(a, k)), f = document.activeElement?.dataset?.v, had = el.contains(document.activeElement); el.innerHTML = ['', ...vals].map(v => `<button type="button" data-v="${v}" aria-pressed="${on[k] === v}">${v || (k === 'topic' ? 'All topics' : 'Any year')}<sup>${v ? pool.filter(a => of(a) === v).length : pool.length}</sup></button>`).join(''); if (had) [...el.children].find(b => b.dataset.v === f)?.focus(); };
    chips($('#chips'), 'topic', TOPICS, a => a.topic); chips($('#years'), 'year', years, yr);
    const rows = l => `<ol class="posts">${l.map(a => row(a, words, near(a, words))).join('')}</ol>`;
    $('#list').innerHTML = !list.length ? '<p class="none">Nothing matches. Try fewer words or another topic.</p>' : sort.value === 'topic' ? TOPICS.map(t => [t, list.filter(a => a.topic === t)]).filter(g => g[1].length).map(([t, l]) => `<section class="group"><h2>${t}</h2>${rows(l)}</section>`).join('') : rows([...list].sort(short[sort.value]));
    $('#count').textContent = `${list.length} ${list.length === 1 ? 'article' : 'articles'}`;
    const p = new URLSearchParams(Object.entries({ q: q.value.trim(), ...on, sort: sort.value === 'topic' ? '' : sort.value }).filter(e => e[1])); history.replaceState(null, '', p.size ? '?' + p : location.pathname);
  }
  for (const [id, k] of [['#chips', 'topic'], ['#years', 'year']]) $(id).addEventListener('click', e => { const b = e.target.closest('button'); if (b) { on[k] = on[k] === b.dataset.v ? '' : b.dataset.v; show(); } });
  q.addEventListener('input', show); sort.addEventListener('change', show); $('#tools').addEventListener('submit', e => e.preventDefault());
  addEventListener('keydown', e => { if (e.key === '/' && !/INPUT|SELECT/.test(document.activeElement.tagName)) { e.preventDefault(); q.focus(); } }); show();
}

/* ---------- tone and moving background follow the section in the middle of the screen ---------- */
// over the film: no pattern, only a soft lamp that follows the cursor (with the crosshair that bg.js draws on everything)
TEN21Bg.motifs.lamp = { film: true, init() {}, draw(s, g, f) { if (f.on < .01) return false; const R = Math.min(560, s.w * .34), l = g.createRadialGradient(f.x, f.y, 0, f.x, f.y, R); [[0, .20], [.35, .10], [.7, .025], [1, 0]].forEach(([p, a]) => l.addColorStop(p, `rgba(190,235,208,${a * f.on})`)); g.fillStyle = l; g.fillRect(f.x - R, f.y - R, R * 2, R * 2); return false; } };
const bg = $('#bg'), parts = $$('[data-tone-to]'); let part = null;
function where() { let best = parts[0]; for (const s of parts) if (s.id === 'writing' ? s.offsetTop - scrollY < 64 : s.getBoundingClientRect().top < innerHeight * .55) best = s; return best; } // Writing slides over the film: the tone turns when it reaches the header
function settle() {
  const s = where(); if (s === part) return; part = s; root.dataset.tone = s.dataset.toneTo; root.classList.toggle('on-end', s.id === 'contact'); root.classList.toggle('past', !s.classList.contains('film'));
  if (!still && bg.dataset.now !== s.dataset.motif) { bg.dataset.now = s.dataset.motif;  TEN21Bg.mount(bg, s.dataset.motif, { strength: 1, cursor: soft ? 'off' : 'on', finest: soft ? 1 : 1.5 }); }
  $('.reel')?.classList.toggle('on', s.classList.contains('film'));
  const v = $('#sign'); if (v && s.id === 'contact' && !still) { v.loop = false; v.src = `assets/film/sign${size}.mp4`; v.play().catch(() => {}); v.onended = () => { v.src = `assets/film/rest-name${size}.mp4`; v.loop = true; v.onended = null; v.play().catch(() => {}); }; } else if (v) v.pause();
}

/* ---------- the film: it always plays, forward or back, toward the stop the page is at. It is never dragged frame by frame ---------- */
const size = innerWidth * devicePixelRatio > 2100 ? '-4k' : '';
// 60 pictures a second where the browser can show them; 30 where it draws without the graphics chip or the decoder is slow
const SIXTY = false; // the 60-a-second films are there
let quick = !SIXTY || still || soft || !$('.film') ? '' : await navigator.mediaCapabilities?.decodingInfo({ type: 'file', video: { contentType: 'video/mp4; codecs="avc1.640034"', width: size ? 3840 : 1920, height: size ? 1800 : 900, bitrate: size ? 12e6 : 5e6, framerate: 60 } }).then(q => q.supported && q.smooth ? '-60' : '', () => '') ?? '';
const NAMES = ['name', 'process', 'piping', 'tracking', 'decisions', 'tools'], INTRO = 105, LEG = 84, FPS = 30, LENGTH = (INTRO + LEG * 5) / 30, T = NAMES.map((_, i) => (INTRO - .75 + LEG * i) / FPS);
const LABEL = [['2022', 'Houston'], ['2022', 'Process'], ['2024', 'Piping'], ['2025', 'Project controls'], ['2026', 'Decisions'], ['Now', 'Software']];
function film() {
  const sec = $('.film'), cam = $('.cam'), fwd = $('#fwd'), rev = $('#rev'), pic = $('#still'), cards = NAMES.map(n => $(`[data-at=${n}]`)), shade = $('.shade'); let natural = false, at = -1, now = null, swapping = false, ok = false, x = 0, y = 0, mx = 0, my = 0, z = 1.02, aim = .485, goal = 0, rate = 1, was = '', last = performance.now(), run = 0;
  const step = () => { if (natural) return 5; const b = sec.getBoundingClientRect(); return Math.round(clamp(-b.top / (b.height - innerHeight)) * 5); }, time = () => now === rev ? LENGTH - rev.currentTime : fwd.currentTime;
  const use = v => { now = v; for (const o of [fwd, rev]) { o.classList.toggle('now', o === v); if (o !== v) o.pause(); } };
  // the other film is moved to the same picture first, and shown only when that picture is there
  function turn(v) { swapping = true; now?.pause(); const t = clamp(LENGTH - v.currentTime === time() ? v.currentTime : LENGTH - (now ? now.currentTime : LENGTH), 0, LENGTH - .02), done = () => { clearTimeout(late); v.removeEventListener('seeked', done); use(v); swapping = false; go(); }, late = setTimeout(done, 700); v.addEventListener('seeked', done); v.currentTime = t; }
  function drive() {
    if (!ok || swapping || !now) return; const d = T[at] - time(), near = .5 / FPS;
    if (Math.abs(d) <= near * 1.6 || (d < 0 && now === fwd && -d < .12) || (d > 0 && now === rev && d < .12)) { if (!now.paused) now.pause(); sleep(at); load(at + 1); return; }
    sleep(-1);
    const want = d > 0 ? fwd : rev; if (want !== now) { if (want === rev && rev.readyState < 1) return; turn(want); return; }
    if (goal !== at) { goal = at; const legs = Math.abs(d) * FPS / LEG; rate = legs > 2.2 ? 3 : legs > 1.15 ? 2 : 1; } // one even speed for the whole move
    if (now.playbackRate !== rate) now.playbackRate = rate; if (now.paused) now.play().catch(() => {});
  }
  // each stop has its own film of the machine at rest. It starts on the very picture the film stops on, and lies over it
  const rest = NAMES.map(n => { const v = document.createElement('video'); v.muted = v.loop = v.playsInline = true; v.preload = 'none'; v.className = 'rest'; cam.append(v); return v; }); let live = -1;
  const load = i => { const v = rest[i]; if (v && !v.src) { v.src = `assets/film/rest-${NAMES[i]}${size}.mp4`; v.preload = 'auto'; } };
  function sleep(i) { if (live === i) return; const o = rest[live]; live = i; if (o) { o.classList.remove('on'); setTimeout(() => { if (o !== rest[live]) o.pause(); }, 380); } const v = rest[i]; if (!v) return; load(i); v.currentTime = 0; v.play().then(() => v.requestVideoFrameCallback(() => { if (live === i) v.classList.add('on'); })).catch(() => {}); }
  function loop(t) {
    const dt = Math.min(.05, (t - last) / 1000), e = 1 - Math.exp(-dt * 3.5); last = t; x += (mx - x) * e; y += (my - y) * e; drive();
    const k = 1 - Math.exp(-dt * 2.2), put = v => { if (v !== was) cam.style.transform = was = v; };
    if (innerWidth <= 820) { // phone: the whole frame is wider than the screen. The name is shown whole, the stops close up
      const W = cam.offsetWidth, H = cam.offsetHeight, to = at ? 1 : innerWidth / (W * .66); z = z > 1.01 ? to : z + (to - z) * k; aim += ((at ? .68 : .485) - aim) * k;
      put(`translate3d(${(innerWidth / 2 - aim * W * z).toFixed(2)}px,${(H * (1 - z) * .55).toFixed(2)}px,0) scale(${z.toFixed(4)})`);
    } else if (soft) { // drawn without the graphics chip: at the stops the film keeps to the right of the words, so there is less to draw. The change follows the film's own clock
      const c = clamp((ok && now ? time() - T[0] : at ? 9 : 0) / (T[1] - T[0]) * 1.7), p = c * c * (3 - 2 * c), side = (30 * p).toFixed(2) + '%', fit = Math.min(1, 1920 / 900 / (innerWidth / innerHeight) / .9); if (cam.style.left !== side) { cam.style.left = side; cam.style.setProperty('--edge', (1 - p).toFixed(3)); } put(p > .999 ? 'none' : `scale(${(fit + (1 - fit) * p).toFixed(4)})`);
    } else { const seen = 1920 / 900 / (cam.offsetWidth / cam.offsetHeight), fit = at ? 1.025 : Math.min(1.025, seen / .9); z += (fit - z) * k; put(`translate3d(${(-x * 11).toFixed(2)}px,${(-y * 7).toFixed(2)}px,0) scale(${z.toFixed(4)})`); }
    run = root.classList.contains('past') ? 0 : requestAnimationFrame(loop); if (!run) { now?.pause(); sleep(-1); }
  }
  const go = () => { if (!run && !root.classList.contains('past')) { last = performance.now(); run = requestAnimationFrame(loop); } };
  function scroll() {
    const i = step(); go(); if (i === at) return; cards[1].classList.toggle('late', soft && at === 0); at = i; cards.forEach((c, k) => c.classList.toggle('in', k === i)); shade.classList.toggle('on', i > 0); sec.classList.toggle('last', i === 5); $('#yr').textContent = LABEL[i][0]; $('#st').textContent = LABEL[i][1];
    if (!ok) pic.src = `assets/${NAMES[i]}.jpg`; go();
  }
  addEventListener('scroll', scroll, { passive: true }); addEventListener('resize', () => { at = -1; scroll(); }); addEventListener('pointermove', e => { if (soft || e.pointerType === 'touch') return; mx = e.clientX / innerWidth * 2 - 1; my = e.clientY / innerHeight * 2 - 1; }, { passive: true });
  fwd.addEventListener('canplay', () => { if (ok) return; ok = true; const i = step(); if (i) fwd.currentTime = T[i]; use(fwd); rev.src = `assets/film/back${size}${quick}.mp4`; rev.preload = 'auto'; rev.load(); go(); }, { once: true }); fwd.addEventListener('error', () => { ok = false; if (quick) { quick = ''; fwd.src = `assets/film/film${size}.mp4`; } }); fwd.src = `assets/film/film${size}${quick}.mp4`; scroll();
  parts_(() => at, v => { if (v !== natural) { natural = v; scroll(); } }, () => !ok || !now || (!swapping && Math.abs(T[at] - time()) < .45));
  window.__film = { get t() { return time(); }, T, get at() { return at; }, get dir() { return now === rev ? -1 : 1; } };
}

/* ---------- the scroll goes in parts: one push plays the film to the next stop, and there it rests until the next push ----------
   The page itself does not move during the film (the stage is pinned), so nothing but the film has to be drawn.
   After the last stop the page belongs to the hand again: Writing slides up over the film as far as it is pulled, and finishes the way by itself when the hand lets go. */
function parts_(at, setNatural, arrived) {
  const sec = $('.film'), next = $('#writing'), reel = $('.reel'), words = $('.stage'), PUSH = 40, QUIET = 160; let sum = 0, lastEvent = 0, held = false, lockTill = 0, glides = 0, gliding = false, ty = null, size = 0, peak = 0, firm = 0, lastY = scrollY, dir = 0, touch = false, handAt = 0, rest = 0;
  const top = i => sec.offsetTop + i * (sec.offsetHeight - innerHeight) / 5, end = () => next.offsetTop, last = () => top(5), jump = y => scrollTo({ top: y, behavior: 'instant' }), inFilm = () => scrollY < last() - 2 || (at() < 5 && scrollY < end() - 2), between = () => scrollY > last() + 2 && scrollY < end() - 2;
  const stop = () => { glides++; if (!soft) gliding = false; };
  function glide(to) { // leaves quickly and lands softly; the way left decides how long it takes
    if (soft) { // moving the whole page is slow here: the sheet is moved as one finished picture over the resting film, and the page takes its place at the end
      if (gliding || Math.abs(to - scrollY) < 1) return; gliding = true; const y = scrollY, down = to > y, film = $$('.cam video').filter(v => !v.paused); film.forEach(v => v.pause()); if (!down) { setNatural(true); jump(to); }
      const at = v => ({ transform: `translate3d(0,${v}px,0)` }), a = next.animate(down ? [at(0), at(y - to)] : [at(to - y), at(0)], { duration: 850, easing: 'cubic-bezier(.35,.1,.15,1)', fill: 'both' });
      words.animate(down ? [{ opacity: 1 }, { opacity: 0, offset: .4 }, { opacity: 0 }] : [{ opacity: 0 }, { opacity: 0, offset: .5 }, { opacity: 1 }], { duration: 850 });
      a.onfinish = () => { if (down) jump(to); a.cancel(); gliding = false; if (!down) film.concat($$('.rest.on')).forEach(v => v.play().catch(() => {})); }; return;
    }
    const from = scrollY, way = to - from, me = ++glides, ms = 420 + 480 * Math.min(1, Math.abs(way) / innerHeight); if (Math.abs(way) < 1) { gliding = false; return; } gliding = true; let t0 = 0;
    requestAnimationFrame(function f(n) { if (me !== glides) return; t0 ||= n - 12; const k = clamp((n - t0) / ms); jump(k < 1 ? from + way * (1 - (1 - k ** 1.25) ** 3) : to); if (k < 1) requestAnimationFrame(f); else gliding = false; });
  }
  const busy = () => gliding || performance.now() < lockTill || !(at() === 0 || arrived());
  function go(d) { // one part on or back; false when the page should scroll by itself
    if (d < 0 && scrollY > last() + 2) { if (scrollY > end() + 2) return false; glide(last()); return true; }
    const i = at() + d; if (i < 0) return true; if (i > 5) { glide(end()); return true; } lockTill = performance.now() + 500; setNatural(false); jump(top(i)); return true;
  }
  addEventListener('wheel', e => {
    if (e.ctrlKey || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return; const n = performance.now(), dy = e.deltaY * (e.deltaMode === 1 ? 33 : e.deltaMode === 2 ? innerHeight : 1), when = Math.min(n, e.timeStamp || n), fresh = when - lastEvent > QUIET, a = Math.abs(dy); lastEvent = when; handAt = n; // the time of the push itself: on a busy computer events arrive late
    firm = !fresh && a >= size * .98 && a > 30 ? firm + 1 : 0; // a hand that keeps turning the wheel, not the fading glide of a trackpad
    if (fresh) { sum = 0; held = false; } else if (held && n > lockTill && (firm > 3 || (a > size * 1.6 && a > 30))) { held = false; sum = 0; }
    peak = fresh ? a : Math.max(peak, a); const tail = peak > 30 && a < peak * .4 && a <= size; // the fading glide of a trackpad: the page finishes the way at once instead of creeping
    size = a; const y = scrollY;
    if (y > last() + 2 || (dy > 0 && y >= last() - 2 && at() === 5)) { // from the last stop on the page moves with the hand
      const d = Math.sign(dy), low = end(), swallow = () => { held = true; e.preventDefault(); };
      if (d > 0 ? y >= low - 2 : y > low + 2) { // the page itself: it scrolls as any page. On the way up it rests at its top first
        if (d > 0 ? gliding || (held && y <= low + 2) : y + dy < low) { if (d < 0) { stop(); jump(low); lockTill = n + 500; } swallow(); } return;
      }
      if (gliding) { if (soft || d === dir) { swallow(); return; } stop(); held = false; }
      if (held || (y <= last() + 2 && busy()) || n < lockTill) { swallow(); return; }
      const notch = e.deltaMode || (e.wheelDeltaY && Math.abs(e.wheelDeltaY + 3 * e.deltaY) > 1); // one click of a mouse wheel is the whole push; a trackpad pulls the page along
      if (soft || notch || (tail && between())) { swallow(); dir = d; glide(d > 0 ? low : last()); return; }
      if (d < 0 && y + dy < last()) { swallow(); jump(last()); lockTill = n + 700; } return;
    }
    e.preventDefault(); if (held || busy()) { held = true; return; }
    sum += dy; if (Math.abs(sum) >= PUSH) { held = true; go(Math.sign(sum)); sum = 0; }
  }, { passive: false });
  addEventListener('scroll', () => {
    const y = scrollY; dir = Math.sign(y - lastY) || dir; lastY = y; const past = y > last() + 2, near = performance.now() - handAt < 500;
    if (past) setNatural(true); else if (y > last() - 2 || !near) setNatural(false); // a throw from below may run into the film: it stays at its last stop
    words.style.opacity = past && y < end() ? clamp(1 - (y - last()) / innerHeight * 2.4).toFixed(2) : '';
    if (!soft) reel.style.transform = past && y < end() ? `translate3d(0,${(-.16 * (y - last())).toFixed(1)}px,0)` : '';
    clearTimeout(rest); rest = setTimeout(quiet, 130);
  }, { passive: true });
  function quiet() { // the hand has let go
    if (gliding || touch) return; const y = scrollY; if (y < last() - 2) { if (at() === 5 && performance.now() - handAt < 1500 && Math.abs(y - last()) > innerHeight * .6) { jump(last()); } return; }
    if (between() && performance.now() - handAt < 1500) { const gone = (y - last()) / (end() - last()); glide(dir > 0 ? (gone > .02 ? end() : last()) : (gone < .98 ? last() : end())); }
  }
  addEventListener('touchstart', e => { stop(); touch = true; handAt = performance.now(); ty = e.touches.length === 1 ? e.touches[0].clientY : null; }, { passive: true });
  for (const n of ['touchend', 'touchcancel']) addEventListener(n, e => { if (e.touches.length) return; touch = false; handAt = performance.now(); clearTimeout(rest); rest = setTimeout(quiet, 130); }, { passive: true });
  addEventListener('touchmove', e => { handAt = performance.now(); if (ty === null) { if (inFilm() && e.cancelable) e.preventDefault(); return; } const d = ty - e.touches[0].clientY; if (scrollY > last() + 2 || (d >= 0 && at() === 5 && arrived() && scrollY >= last() - 2)) { if (Math.abs(d) > 4) ty = NaN; return; } if (ty !== ty) return; if (e.cancelable) e.preventDefault(); if (Math.abs(d) > 36) { ty = null; if (!busy()) go(Math.sign(d)); } }, { passive: false });
  addEventListener('keydown', e => { if (e.metaKey || e.ctrlKey || e.altKey || e.target.closest('input,select,textarea') || (e.key === ' ' && e.target.closest('a,button'))) return; const d = { ArrowDown: 1, PageDown: 1, ArrowUp: -1, PageUp: -1, ' ': e.shiftKey ? -1 : 1 }[e.key]; if (!d || scrollY > end() + 2 || (d > 0 && scrollY >= end() - 2)) return; e.preventDefault(); if (!e.repeat && !busy()) go(d); });
  // links cut straight to their section instead of running through the whole film
  document.addEventListener('click', e => { const a = e.target.closest('a[href^="#"]'), t = a && $(a.getAttribute('href')); if (!t || e.metaKey || e.ctrlKey) return; e.preventDefault(); stop(); handAt = 0; history.pushState(null, '', a.getAttribute('href')); jump(t.id === 'top' ? 0 : t.getBoundingClientRect().top + scrollY); });
  let rt = 0, keep = null; addEventListener('resize', () => { if (keep === null && inFilm()) keep = at(); clearTimeout(rt); rt = setTimeout(() => { if (keep !== null) jump(top(keep)); keep = null; }, 150); });
}

writing(); settle(); addEventListener('scroll', settle, { passive: true }); if (soft) addEventListener('scroll', () => TEN21Bg.hold(160), { passive: true }); if ($('.film') && !still) film();
$('.save')?.addEventListener('click', () => print());
if (!still) { const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('seen'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' }); $$('.head,.topics,.post,dl,.art,.more').forEach(e => { if (e.closest('#writing')) return; // it arrives with its sheet
  e.classList.add('up'); io.observe(e); }); }
root.dataset.ready = 1;

/* ---------- article: the contents list follows the text, a line at the top shows how far along the reader is ---------- */
const text = $('.text');
if (text) {
  const marks = $$('.toc a').map(a => [a, document.getElementById(a.hash.slice(1))]), line = $('.read'); let on = null, due = 0;
  const follow = () => { due = 0; const b = text.getBoundingClientRect(); line.style.transform = `scaleX(${clamp((innerHeight * .6 - b.top) / b.height).toFixed(4)})`; let cur = marks[0]; for (const m of marks) if (m[1].getBoundingClientRect().top < innerHeight * .35) cur = m; if (cur !== on) { on?.[0].removeAttribute('aria-current'); cur?.[0].setAttribute('aria-current', 'true'); on = cur; } };
  addEventListener('scroll', () => { due ||= requestAnimationFrame(follow); }, { passive: true }); addEventListener('resize', follow); follow();
}
