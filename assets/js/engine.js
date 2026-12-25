/* Shared canvas engine. Prepended to every component script; defined once per page.
   One animation loop drives every canvas; anything off-screen, detached or in a
   hidden tab costs nothing. Honours prefers-reduced-motion with a still frame. */
if (!window.__nexus) window.__nexus = (() => {
  const C = { v: "139,92,246", c: "34,211,238", b: "59,130,246", p: "236,72,153", w: "226,232,240" };
  const PAL = [C.c, C.v, C.p, C.b];
  const rgba = (c, a) => `rgba(${c},${Math.max(0, Math.min(1, a))})`;
  const TAU = Math.PI * 2, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const ease = x => { x = clamp(x); return x * x * (3 - 2 * x); };
  const mix = (a, b, k) => a + (b - a) * k;
  const still = matchMedia("(prefers-reduced-motion: reduce)");
  const lowEnd = (navigator.hardwareConcurrency || 4) <= 4 || innerWidth < 700;
  const rng = seed => () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
  const gauss = r => (r() + r() + r() + r() - 2) / 1.0;
  const range = (n, f) => Array.from({ length: n }, (_, i) => f(i));

  /* ---------- drawing helpers. g = {x, w, h, t, r(state), P(project)} ---------- */
  const dot = (g, p, r, c, a = 1) => {
    const x = g.x, R = r * p.s;
    x.fillStyle = rgba(c, a * .16); x.beginPath(); x.arc(p.x, p.y, R * 2.6, 0, TAU); x.fill();
    x.fillStyle = rgba(c, a); x.beginPath(); x.arc(p.x, p.y, R, 0, TAU); x.fill();
  };
  const line = (g, a, b, c, o = .4, w = 1) => {
    g.x.strokeStyle = rgba(c, o); g.x.lineWidth = w; g.x.beginPath(); g.x.moveTo(a.x, a.y); g.x.lineTo(b.x, b.y); g.x.stroke();
  };
  const path = (g, pts, c, o = 1, w = 2, glow = true) => {
    const x = g.x; if (pts.length < 2) return;
    x.beginPath(); pts.forEach((p, i) => i ? x.lineTo(p.x, p.y) : x.moveTo(p.x, p.y));
    x.lineJoin = "round";
    if (glow) { x.strokeStyle = rgba(c, o * .18); x.lineWidth = w * 4; x.stroke(); }
    x.strokeStyle = rgba(c, o); x.lineWidth = w; x.stroke();
  };
  const quad = (g, pts, c, o) => {
    g.x.fillStyle = rgba(c, o); g.x.beginPath(); pts.forEach((p, i) => i ? g.x.lineTo(p.x, p.y) : g.x.moveTo(p.x, p.y)); g.x.closePath(); g.x.fill();
  };
  const floor = (g, y = .8) => {
    for (let i = -4; i <= 4; i++) {
      line(g, g.P(i / 4 * 1.4, y, -1), g.P(i / 4 * 1.4, y, 1), C.b, .13);
      line(g, g.P(-1.4, y, i / 4), g.P(1.4, y, i / 4), C.b, .13);
    }
  };

  /* ---------- one renderer per kind of model ---------- */
  const V = {};
  V.regression = {
    init: r => range(46, () => { const x = r() * 2 - 1, z = r() * 2 - 1; return { x: x * 1.25, z: z * .9, y: -(x * .5 + z * .16) + gauss(r) * .22 }; }),
    draw(g, pts) {
      floor(g); const k = mix(.2, 1, ease((g.t % 9) / 2.5)) * (1 - ease((g.t % 9 - 8.2) / .8)) ;
      const f = (x, z) => -(x / 1.25 * .5 + z / .9 * .16) * k;
      quad(g, [g.P(-1.3, f(-1.3, -.9), -.9), g.P(1.3, f(1.3, -.9), -.9), g.P(1.3, f(1.3, .9), .9), g.P(-1.3, f(-1.3, .9), .9)], C.v, .2);
      pts.forEach(p => { const a = g.P(p.x, p.y, p.z), b = g.P(p.x, f(p.x, p.z), p.z); line(g, a, b, C.p, .4); dot(g, a, 2.6, C.c, .95); });
      path(g, [g.P(-1.3, f(-1.3, 0), 0), g.P(1.3, f(1.3, 0), 0)], C.v, 1, 2.4);
    }
  };
  V.boundary = {
    init: r => range(64, i => { const s = i % 2 ? 1 : -1; return { s, x: s * (.28 + r() * .75), y: gauss(r) * .6, z: gauss(r) * .7, sv: 0 }; }),
    draw(g, pts) {
      floor(g); const a = .95 * (1 - ease((g.t % 10) / 3.2)) + Math.sin(g.t * .5) * .06;
      const n = [Math.cos(a), Math.sin(a)], pl = o => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([u, v]) => g.P(n[0] * o - n[1] * u * .85, n[1] * o + n[0] * u * .85, v * .9));
      pts.forEach(p => { const d = p.x * n[0] + p.y * n[1], ok = d * p.s > 0; dot(g, g.P(p.x, p.y, p.z), ok ? 2.7 : 3.2, ok ? (p.s > 0 ? C.c : C.v) : C.p, .95); });
      quad(g, pl(0), C.w, .1); [-.2, .2].forEach(o => path(g, [...pl(o), pl(o)[0]], C.b, .28, 1, false));
      path(g, [...pl(0), pl(0)[0]], C.w, .65, 1.3);
    }
  };
  V.clusters = {
    init: r => { const m = [[-.8, -.25, .2], [.75, -.4, -.3], [.1, .45, .45]]; return { m, s: m.map(() => [r() * 1.6 - .8, r() - .5, r() - .5]), p: range(78, i => ({ k: i % 3, q: m[i % 3].map(v => v + gauss(r) * .3) })) }; },
    draw(g, d) {
      floor(g); const u = g.t % 10, k = ease(u / 4) * (1 - ease((u - 9) / 1));
      const c = d.m.map((m, i) => m.map((v, j) => mix(d.s[i][j], v, k)));
      d.p.forEach(p => {
        let b = 0, bd = 9; c.forEach((q, i) => { const e = Math.hypot(...q.map((v, j) => v - p.q[j])); if (e < bd) bd = e, b = i; });
        const a = g.P(...p.q); line(g, a, g.P(...c[b]), PAL[b], .13); dot(g, a, 2.4, PAL[b], .9);
      });
      c.forEach((q, i) => { const a = g.P(...q), R = 7 * a.s; dot(g, a, 4.4, PAL[i]); g.x.strokeStyle = rgba(C.w, .8); g.x.lineWidth = 1.2; g.x.beginPath(); g.x.arc(a.x, a.y, R + Math.sin(g.t * 2 + i) * 1.5, 0, TAU); g.x.stroke(); });
    }
  };
  V.neighbours = {
    init: r => range(60, i => ({ k: i % 2, x: (i % 2 ? .5 : -.5) + gauss(r) * .5, y: gauss(r) * .55, z: gauss(r) * .6, f: r() * TAU })),
    draw(g, pts) {
      floor(g); const q = [Math.sin(g.t * .45) * .95, Math.sin(g.t * .8) * .35, Math.cos(g.t * .6) * .4];
      const near = pts.map(p => ({ p, x: p.x, y: p.y + Math.sin(g.t + p.f) * .03, z: p.z })).map(o => ({ ...o, d: Math.hypot(o.x - q[0], o.y - q[1], o.z - q[2]) })).sort((a, b) => a.d - b.d);
      const top = near.slice(0, 5), vote = top.filter(o => o.p.k).length > 2 ? 1 : 0, Q = g.P(...q);
      near.forEach((o, i) => dot(g, g.P(o.x, o.y, o.z), i < 5 ? 3.6 : 2.4, PAL[o.p.k], i < 5 ? 1 : .55));
      top.forEach(o => line(g, Q, g.P(o.x, o.y, o.z), C.w, .75, 1.3));
      dot(g, Q, 5, PAL[vote]); g.x.strokeStyle = rgba(C.w, .9); g.x.lineWidth = 1.5; g.x.beginPath(); g.x.arc(Q.x, Q.y, 9 * Q.s, 0, TAU); g.x.stroke();
    }
  };
  const branch = (r, x, z, w, depth) => {
    const n = [{ x, y: .78, z, d: 0, up: -1 }];
    const go = (i, sp) => { const a = n[i]; if (a.d === depth) return; [-1, 1].forEach(s => { n.push({ x: a.x + s * sp + gauss(r) * .02, y: a.y - (depth > 3 ? 1.4 : 1.05) / depth, z: a.z + s * (a.d % 2 ? .28 : -.18) * w, d: a.d + 1, up: i, leaf: a.d + 1 === depth, k: r() > .5 ? 1 : 0 }); go(n.length - 1, sp * .52); }); };
    go(0, w); return n;
  };
  const tree = (g, n, depth, phase, size = 1) => {
    const u = (g.t + phase) % 9, grow = u / .7, fade = 1 - ease((u - 8.2) / .8), hit = Math.floor((g.t + phase) * .8);
    let on = 0; const route = new Set([0]); while (on >= 0 && !n[on].leaf) { const kids = n.map((q, i) => i).filter(i => n[i].up === on); on = kids[(hit >> n[on].d) & 1] ?? -1; route.add(on); }
    n.forEach((q, i) => {
      const k = ease(grow - q.d) * fade; if (k <= 0) return; const a = g.P(q.x, q.y, q.z), lit = route.has(i) && u > depth;
      if (q.up >= 0) { const p = n[q.up], e = g.P(mix(p.x, q.x, k), mix(p.y, q.y, k), mix(p.z, q.z, k)); line(g, g.P(p.x, p.y, p.z), e, lit ? C.w : C.v, (lit ? .95 : .5) * fade, (lit ? 2 : 1.2) * size); }
      dot(g, a, (q.leaf ? 3.4 : 2.8) * size, q.leaf ? PAL[q.k] : C.v, k);
    });
  };
  V.tree = { init: r => branch(r, 0, 0, .72, 4), draw(g, n) { floor(g); tree(g, n, 4, 0); } };
  V.forest = {
    init: r => [[-.95, .1], [0, -.35], [.95, .1], [-.45, .75], [.5, .75]].map(([x, z]) => branch(r, x, z, .26, 3)),
    draw(g, d) { floor(g); d.forEach((n, i) => tree(g, n, 3, i * .5, .8)); }
  };
  V.forecast = {
    init: r => { const o = [r() * 9, r() * 9]; return range(91, i => Math.sin(i * .42 + o[0]) * .24 + Math.sin(i * .13 + o[1]) * .2 - i * .004 + gauss(r) * .05); },
    draw(g, y) {
      floor(g); const u = g.t * 5, s0 = Math.floor(u), f = u - s0, n = 60, cut = 40;
      const at = i => { const j = (s0 + i) % y.length; return y[j] + Math.floor(0); }, P = (i, v, z = 0) => g.P((i - f) / n * 2.7 - 1.35, v, z);
      const past = range(cut, i => P(i, at(i))), fut = range(n - cut, i => ({ i: i + cut - 1, v: mix(at(i + cut - 1), at(cut - 1) * .3 + at(i + cut - 1) * .7, i / 20) }));
      const band = fut.map((q, i) => P(q.i, q.v - i * .017)).concat(fut.map((q, i) => P(q.i, q.v + i * .017)).reverse());
      quad(g, band, C.v, .22); path(g, past, C.c, 1, 2.2);
      g.x.setLineDash([5, 5]); path(g, fut.map(q => P(q.i, q.v)), C.p, 1, 2.2, false); g.x.setLineDash([]);
      const a = P(cut - 1, -.85), b = P(cut - 1, .8); line(g, a, b, C.w, .35); dot(g, P(cut - 1, at(cut - 1)), 4, C.w);
      range(12, i => { const j = i * 5, q = P(j, .8, .3), e = P(j, .8 - (at(j) + .75) * .3, .3); line(g, q, e, j < cut ? C.b : C.v, .6, 4); });
    }
  };
  V.surface = {
    init: r => range(4, () => [r() * 2 - 1, r() * 2 - 1, .5 + r() * .5, r() * TAU]),
    draw(g, h) {
      const N = 15, f = (x, z) => .5 - h.reduce((s, q) => s + q[2] * (.75 + .25 * Math.sin(g.t * .9 + q[3])) * Math.exp(-((x - q[0]) ** 2 + (z - q[1]) ** 2) * 5), 0);
      const G = range(N, i => range(N, j => { const x = i / (N - 1) * 2 - 1, z = j / (N - 1) * 2 - 1, y = f(x, z); return { ...g.P(x * 1.3, y, z), y0: y }; }));
      const col = y => { const k = clamp((.5 - y) / 1); return `${mix(59, 236, k) | 0},${mix(130, 72, k) | 0},${mix(246, 200, k) | 0}`; };
      for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const a = G[i][j]; if (i + 1 < N) line(g, a, G[i + 1][j], col(a.y0), .65, 1.1); if (j + 1 < N) line(g, a, G[i][j + 1], col(a.y0), .65, 1.1); if (a.y0 < 0) dot(g, a, 1.6, col(a.y0), .9); }
    }
  };
  V.projection = {
    init: r => range(70, i => { const u = gauss(r) * .9, k = i % 2; return { k, x: u, y: (k ? -.32 : .32) + gauss(r) * .22 - u * .2, z: gauss(r) * .75 }; }),
    draw(g, pts) {
      const k = ease((Math.sin(g.t * .55) + .75) / 1.4), Z = -.95;
      const c = [[-1.35, -.85], [1.35, -.85], [1.35, .85], [-1.35, .85]].map(([x, y]) => g.P(x, y, Z)); quad(g, c, C.b, .12); path(g, [...c, c[0]], C.b, .6, 1.2, false);
      pts.forEach(p => { const s = g.P(p.x, p.y, Z), a = g.P(p.x, p.y, mix(p.z, Z, k)); line(g, g.P(p.x, p.y, p.z), s, PAL[p.k], .12); dot(g, a, 2.6, PAL[p.k], .95); });
      path(g, [g.P(-1.2, .24, Z), g.P(1.2, -.24, Z)], C.w, .7, 1.4); path(g, [g.P(-.12, -.6, Z), g.P(.12, .6, Z)], C.w, .4, 1.2, false);
    }
  };
  V.biasvariance = {
    init: r => { const T = x => Math.sin(x * 2.6) * -.45; const mk = (deg) => range(9, () => { const o = range(4, () => gauss(r)); return x => deg === 0 ? T(0) - x * .25 + o[0] * .06 : deg === 1 ? T(x) + (o[0] * .05 + o[1] * .05 * x) : T(x) + (o[0] * Math.sin(x * 7 + o[1] * 4) + o[2] * Math.sin(x * 11 + o[3] * 4)) * .3; }); return { T, sets: [mk(0), mk(1), mk(2)], pts: range(20, i => { const x = i / 19 * 2 - 1; return [x, T(x) + gauss(r) * .14]; }) }; },
    draw(g, d) {
      floor(g); const u = (g.t / 3.4) % 3, n = Math.floor(u), k = ease((u - n - .75) / .25), A = d.sets[n], B = d.sets[(n + 1) % 3], X = range(40, i => i / 39 * 2 - 1);
      A.forEach((f, i) => path(g, X.map(x => g.P(x * 1.3, mix(f(x), B[i](x), k), (i - 4) * .1)), C.v, .5, 1.2, false));
      path(g, X.map(x => g.P(x * 1.3, d.T(x), 0)), C.c, 1, 2.4); d.pts.forEach(([x, y]) => dot(g, g.P(x * 1.3, y, 0), 2.4, C.p, .9));
      g.x.fillStyle = rgba(C.w, .8); g.x.font = "500 12px Inter, sans-serif"; g.x.textAlign = "left"; g.x.fillText(["High bias", "Balanced", "High variance"][k > .5 ? (n + 1) % 3 : n], 14, g.h - 14);
    }
  };
  V.stream = {
    init: r => range(64, () => ({ o: r(), y: gauss(r) * .55, z: gauss(r) * .6, v: .07 + r() * .06, bad: r() < .2, n: r() })),
    draw(g, pk) {
      floor(g); const gate = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([y, z]) => g.P(0, y * .75, z * .7));
      const side = after => pk.forEach(p => {
        const u = (p.o + g.t * p.v) % 1, x = u * 2.8 - 1.4; if (x > 0 !== after) return;
        const lift = after ? ease(x / .9) : 0, y = after ? mix(p.y, p.bad ? -.72 : p.y * .5 + .25, lift) : p.y, a = clamp(Math.min(u, 1 - u) * 9), c = after ? (p.bad ? C.p : C.c) : C.w;
        const e = g.P(x, y, p.z); line(g, g.P(x - .16, after ? mix(y, p.y, .1) : y, p.z), e, c, a * .45, 1.5); dot(g, e, p.bad && after ? 3.4 : 2.3, c, a * (after ? 1 : .6));
      });
      side(false); quad(g, gate, C.v, .16); path(g, [...gate, gate[0]], C.v, .95, 1.6);
      const s = Math.sin(g.t * 1.6) * .75; path(g, [g.P(0, s, -.7), g.P(0, s, .7)], C.c, .9, 1.6); side(true);
    }
  };
  V.tokens = {
    init: r => "token,context,toxic,word,comment,flag,vector,safe,text".split(",").map((w, i) => { const k = i % 3 === 2 && i < 8 ? 1 : 0, a = i * 2.4; return { w, k, q: k ? [.95, i === 2 ? -.5 : -.12, .1] : [Math.cos(a) * .75 - .35, -.68 + i * .165, Math.sin(a) * .5], f: r() * TAU }; }),
    draw(g, d) {
      floor(g, .9); const A = d.map(o => ({ o, p: g.P(o.q[0], o.q[1] + Math.sin(g.t * .7 + o.f) * .05, o.q[2]) }));
      A.forEach((a, i) => A.slice(i + 1).forEach(b => { const e = Math.hypot(...a.o.q.map((v, j) => v - b.o.q[j])); if (e < 1.2) line(g, a.p, b.p, a.o.k && b.o.k ? C.p : C.b, .6 * (1 - e / 1.3)); }));
      const act = Math.floor(g.t * 1.1) % d.length;
      A.sort((a, b) => a.p.s - b.p.s).forEach(({ o, p }) => { const on = d[act] === o, c = o.k ? C.p : on ? C.c : C.v; dot(g, p, on ? 4 : 2.6, c); g.x.font = `500 ${Math.round(11.5 * p.s)}px "JetBrains Mono", monospace`; g.x.textAlign = "left"; g.x.fillStyle = rgba(on || o.k ? c : C.w, clamp(p.s - .25)); g.x.fillText(o.w, p.x + 8, p.y + 4); });
    }
  };
  V.network = {
    init: () => { const L = [4, 7, 7, 5, 2], N = []; L.forEach((n, l) => range(n, i => { const a = i / n * TAU + l; N.push({ l, x: (l / (L.length - 1) * 2 - 1) * 1.35, y: Math.sin(a) * (n > 2 ? .72 : .3), z: Math.cos(a) * (n > 2 ? .72 : .3) }); })); return { N, E: N.flatMap((a, i) => N.map((b, j) => b.l === a.l + 1 ? [i, j, (i * 7 + j * 13) % 17 / 17] : 0).filter(Boolean)) }; },
    draw(g, d) {
      const P = d.N.map(n => g.P(n.x, n.y, n.z));
      d.E.forEach(([a, b, o], i) => { line(g, P[a], P[b], i % 3 ? C.b : C.v, .2); if (i % 4 === 0) { const u = (g.t * .45 + o) % 1; dot(g, { x: mix(P[a].x, P[b].x, u), y: mix(P[a].y, P[b].y, u), s: 1 }, 1.7, C.w, Math.sin(u * Math.PI)); } });
      P.forEach((p, i) => dot(g, p, 4, [C.c, C.v, C.v, C.b, C.p][d.N[i].l]));
    }
  };

  /* ---------- scheduler ---------- */
  const items = new Set(); let raf = 0, last = 0;
  const seen = new IntersectionObserver(es => { es.forEach(e => { e.target.__on = e.isIntersecting; }); kick(); }, { rootMargin: "60px" });
  const frame = now => {
    raf = 0; if (document.hidden) return;
    const gap = lowEnd ? 40 : 22, due = now - last >= gap; let live = false;
    if (due) last = now;
    items.forEach(it => {
      if (!it.el.isConnected) { if (it.born && now - it.born > 2000) { items.delete(it); seen.unobserve(it.el); } else { it.born ||= now; live = true; } return; }
      it.born = 0; if (!it.el.__on) return; if (!still.matches) live = true; if (due || still.matches) it.tick(now);
    });
    if (live) raf = requestAnimationFrame(frame);
  };
  const kick = () => { if (!raf) raf = requestAnimationFrame(frame); };
  document.addEventListener("visibilitychange", kick); still.addEventListener("change", kick);
  addEventListener("resize", () => setTimeout(kick, 80));
  const add = (el, tick) => { const it = { el, tick }; items.add(it); seen.observe(el); kick(); return it; };
  const fit = (cv, cap = 1.6) => {
    const d = Math.min(devicePixelRatio || 1, lowEnd ? 1.25 : cap), w = cv.clientWidth, h = cv.clientHeight;
    if (cv.width !== Math.round(w * d) || cv.height !== Math.round(h * d)) { cv.width = Math.round(w * d); cv.height = Math.round(h * d); }
    const x = cv.getContext("2d"); x.setTransform(d, 0, 0, d, 0, 0); x.clearRect(0, 0, w, h); return { x, w, h };
  };

  /* Mount a model animation on a canvas. Drag or hover to turn it. */
  const viz = (cv, type, seed = 1, opt = {}) => {
    const kind = V[type] || V.network, data = kind.init(rng(seed * 9973 + 7)); let px = 0, py = 0, tx = 0, ty = 0;
    const host = opt.host || cv;
    host.addEventListener("pointermove", e => { const b = host.getBoundingClientRect(); tx = (e.clientX - b.left) / b.width - .5; ty = (e.clientY - b.top) / b.height - .5; });
    host.addEventListener("pointerleave", () => { tx = ty = 0; });
    return add(cv, now => {
      const f = fit(cv); if (!f.w) return; px += (tx - px) * .08; py += (ty - py) * .08;
      const t = still.matches ? 5.5 : now / 1000 + seed * 1.7, ry = Math.sin(t * .22) * .5 + px * 1.6, rx = .32 + py * .8;
      const cy = Math.cos(ry), sy = Math.sin(ry), cx = Math.cos(rx), sx = Math.sin(rx), k = Math.min(f.w / 3.5, f.h / 2.25), ds = clamp(k / 90, .75, 1.7);
      const P = (x, y, z) => { const X = x * cy - z * sy, Z = x * sy + z * cy, Y = y * cx - Z * sx, W = y * sx + Z * cx, s = 3.6 / (3.6 - W); return { x: f.w / 2 + X * k * s, y: f.h / 2 + Y * k * s, s: s * ds }; };
      kind.draw({ ...f, t, P }, data);
    });
  };

  /* Count-up numbers. Final value is already in the DOM, so nothing is lost without motion. */
  const count = el => {
    const to = +el.dataset.count; if (still.matches || el.__done) return; el.__done = 1; el.textContent = "0";
    const io = new IntersectionObserver(([e]) => { if (!e.isIntersecting) return; io.disconnect(); const s = performance.now(); const step = n => { const k = clamp((n - s) / 1300); el.textContent = Math.round(to * (1 - (1 - k) ** 4)); if (k < 1 && !document.hidden) requestAnimationFrame(step); else el.textContent = to; }; requestAnimationFrame(step); });
    io.observe(el);
  };
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
  const top = (smooth = true) => { const m = document.querySelector('[data-testid="stMain"]'); (m || window).scrollTo({ top: 0, behavior: smooth && !still.matches ? "smooth" : "instant" }); };
  /* true when the component must (re)build its DOM; Streamlit re-invokes scripts on every rerun */
  const changed = (root, data) => { const k = JSON.stringify(data ?? 0); if (root.__k === k) return false; root.__k = k; return true; };
  return { C, PAL, rgba, TAU, clamp, mix, rng, gauss, range, still, lowEnd, add, fit, viz, count, esc, top, changed, kinds: Object.keys(V) };
})();
