/* The two backgrounds of the light pages, kept moving on their own: light runs along the lines, stars turn in a wave, traffic follows the streets. Laid over the TEN21 Labs motifs. */
(function () {
  'use strict'; var M = TEN21Bg.motifs, TAU = Math.PI * 2, plan = M.plan.draw, route = M.route.draw;
  function hash(i, j) { var n = Math.sin(i * 127.1 + j * 311.7 + 17.3) * 43758.5453; return n - Math.floor(n); }
  function mod(a, n) { return ((a % n) + n) % n; }
  function ink(c, a) { return 'rgba(' + (c[0] | 0) + ',' + (c[1] | 0) + ',' + (c[2] | 0) + ',' + a.toFixed(3) + ')'; }
  /* short lights with a fading tail, each on one line of a grid: [x, y, along x?, direction, length] */
  function runners(g, L, c, w) {
    for (var b = 0; b < 4; b++) { g.beginPath(); L.forEach(function (r) { var a = r[4] * b / 4, e = r[4] * (b + 1) / 4; if (r[2]) { g.moveTo(r[0] - r[3] * a, r[1]); g.lineTo(r[0] - r[3] * e, r[1]); } else { g.moveTo(r[0], r[1] - r[3] * a); g.lineTo(r[0], r[1] - r[3] * e); } }); g.lineWidth = w; g.strokeStyle = ink(c, [.8, .45, .22, .09][b]); g.stroke(); }
    g.beginPath(); L.forEach(function (r) { g.moveTo(r[0] + 2.3, r[1]); g.arc(r[0], r[1], 2.3, 0, TAU); }); g.fillStyle = ink(c, .95); g.fill();
  }
  /* paler where the text stands. Done in the drawing itself: a CSS mask halves the frame rate where there is no graphics chip */
  function quiet(g, s) { if (s.w < 900) return; var G = g.createLinearGradient(0, 0, s.w, 0); [[.08, 0], [.30, .72], [.60, .72], [.84, 0]].forEach(function (q) { G.addColorStop(q[0], 'rgba(0,0,0,' + q[1] + ')'); }); g.globalCompositeOperation = 'destination-out'; g.fillStyle = G; g.fillRect(s.w * .08, 0, s.w * .76, s.h); g.globalCompositeOperation = 'source-over'; }
  M.plan.draw = function (s, g, f) {
    var T = s.T, w = s.w, h = s.h, m = T / 2, i, k, L = [], B = [[], [], []];
    plan(s, g, Object.assign({}, f, { p: Math.min(1, f.p * .6 + .42 + .16 * Math.sin(f.t * .32)) }));               /* the sheet keeps drawing and clearing itself */
    s.cells.forEach(function (c) { var v = Math.pow(.5 + .5 * Math.cos((c.x + c.y * .6) / (T * 2.7) - f.t * 1.05), 5), dx = c.x + m - f.x, dy = c.y + m - f.y; v = Math.max(v, f.on * Math.exp(-(dx * dx + dy * dy) / (T * T * 4))); if (v > .12) B[Math.min(2, v * 3 | 0)].push(c.x + m, c.y + m, v); });
    for (k = 0; k < 3; k++) { if (!B[k].length) continue; g.beginPath(); for (i = 0; i < B[k].length; i += 3) { var v = B[k][i + 2], r = T * (.12 + .20 * v), a0 = f.t * .35 + v * 1.2; for (var q = 0; q < 2; q++) for (var j = 0; j < 5; j++) { var a = a0 + q * TAU / 8 + j * TAU / 4, X = B[k][i] + Math.cos(a) * r, Y = B[k][i + 1] + Math.sin(a) * r; j ? g.lineTo(X, Y) : g.moveTo(X, Y); } } g.lineWidth = 1.2; g.strokeStyle = ink(f.c.action, .22 + .26 * k); g.stroke(); }
    var nx = Math.ceil(w / T), ny = Math.ceil(h / T), n = Math.round(10 + w / 220);
    for (i = 0; i < n; i++) { var e = 80 + 130 * hash(i, 4), d = hash(i, 5) < .5 ? -1 : 1, len = T * (1.2 + 1.6 * hash(i, 6)), span = (i % 3 ? w : h) + 2 * len, turn = Math.floor((f.t * e + hash(i, 7) * span) / span), z = mod(f.t * e + hash(i, 7) * span, span) - len; if (d < 0) z = span - 2 * len - z; if (i % 3) L.push([z, Math.floor(hash(i, turn) * ny) * T, true, d, len]); else L.push([Math.floor(hash(i, turn) * nx) * T, z, false, d, len]); }
    runners(g, L, f.c.action, 1.6); quiet(g, s); return true;
  };
  M.route.draw = function (s, g, f) {
    route(s, g, Object.assign({}, f, { p: Math.min(1, .25 + f.p * .8) }));
    var ox = s.w / 2 + Math.sin(f.t * .07) * 6, oy = s.h / 2 + Math.cos(f.t * .06) * 5 - (Math.min(1, .25 + f.p * .8) - .5) * s.h * .09, R = s.R, W = s.walk, i, L = [], n = Math.round(22 + s.w / 90);
    g.save(); g.translate(ox, oy); g.rotate(Math.atan2(s.S, s.C));
    for (i = 0; i < n; i++) { var e = 45 + 95 * hash(i, 14), d = hash(i, 15) < .5 ? -1 : 1, len = 40 + 90 * hash(i, 16), span = 2 * R, k = f.t * e + hash(i, 17) * span, turn = Math.floor(k / span), z = (mod(k, span) - R) * d; if (i % 2) L.push([z, s.V[Math.floor(hash(i, turn + 2) * s.V.length)], true, d, len]); else L.push([s.U[Math.floor(hash(i, turn + 2) * s.U.length)], z, false, d, len]); }
    runners(g, L, f.c.action, 1.5);
    g.beginPath(); W.forEach(function (p, j) { j ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]); }); g.setLineDash([26, 120]); g.lineDashOffset = -f.t * 95; g.lineCap = 'round'; g.lineWidth = 3; g.strokeStyle = ink(f.c.action, .8); g.stroke(); g.setLineDash([]); g.lineCap = 'butt';
    [W[0], W[W.length - 1]].forEach(function (p, j) { for (var q = 0; q < 3; q++) { var v = mod(f.t * .34 + q / 3 + j * .5, 1); g.beginPath(); g.arc(p[0], p[1], 12 + 74 * v, 0, TAU); g.lineWidth = 1.3; g.strokeStyle = ink(f.c.action, .5 * (1 - v) * Math.min(1, v * 6)); g.stroke(); } });
    g.restore(); quiet(g, s); return true;
  };
})();
