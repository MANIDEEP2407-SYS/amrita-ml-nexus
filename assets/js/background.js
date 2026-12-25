/* Full-page backdrop. Lives on <body>, so it survives page changes and reruns. */
export default function ({ data }) {
  const N = window.__nexus;
  if (data && document.body.dataset.nxPage !== data.page) { const first = !document.body.dataset.nxPage; document.body.dataset.nxPage = data.page; if (!first) N.top(false); }
  if (document.getElementById("nx-bg")) return;
  const cv = Object.assign(document.createElement("canvas"), { id: "nx-bg" }); cv.setAttribute("aria-hidden", "true"); document.body.prepend(cv);
  const r = N.rng(42), dense = N.lowEnd ? 28 : 62, { C, rgba } = N;
  const pts = N.range(dense, () => ({ x: r(), y: r(), z: .35 + r() * .65, vx: (r() - .5) * .012, vy: (r() - .5) * .012, c: N.PAL[Math.floor(r() * 4)] }));
  const sym = N.range(N.lowEnd ? 7 : 15, i => ({ s: "∑ ∂ ∇ θ λ σ μ ∫ π ŷ β α ∞ Δ ε".split(" ")[i % 15], x: r(), y: r(), z: .5 + r() * .8, v: .004 + r() * .006 }));
  const bits = N.range(N.lowEnd ? 4 : 9, () => ({ x: r(), y: r(), v: .03 + r() * .05, b: N.range(9, () => r() > .5 ? "1" : "0") }));
  let mx = 0, my = 0, ox = 0, oy = 0; addEventListener("pointermove", e => { mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5; }, { passive: true });
  N.add(cv, now => {
    const { x, w, h } = N.fit(cv, 1.25), t = N.still.matches ? 10 : now / 1000; ox += (mx - ox) * .04; oy += (my - oy) * .04;
    const at = p => ({ x: ((p.x + (p.vx || 0) * t) % 1 + 1) % 1 * (w + 80) - 40 - ox * 40 * p.z, y: ((p.y + (p.vy || 0) * t) % 1 + 1) % 1 * (h + 80) - 40 - oy * 40 * p.z });
    x.lineWidth = 1; const g = 72, dx = (t * 3 - ox * 20) % g, dy = (t * 3 - oy * 20) % g; x.strokeStyle = rgba(C.b, .045); x.beginPath();
    for (let i = dx - g; i < w + g; i += g) { x.moveTo(i, 0); x.lineTo(i, h); } for (let j = dy - g; j < h + g; j += g) { x.moveTo(0, j); x.lineTo(w, j); } x.stroke();
    const A = pts.map(at); for (let i = 0; i < A.length; i++) for (let j = i + 1; j < A.length; j++) { const a = A[i], b = A[j], d = Math.hypot(a.x - b.x, a.y - b.y); if (d < 130) { x.strokeStyle = rgba(C.v, .2 * (1 - d / 130)); x.beginPath(); x.moveTo(a.x, a.y); x.lineTo(b.x, b.y); x.stroke(); } }
    A.forEach((a, i) => { const p = pts[i]; x.fillStyle = rgba(p.c, .1); x.beginPath(); x.arc(a.x, a.y, 5 * p.z, 0, N.TAU); x.fill(); x.fillStyle = rgba(p.c, .55 * p.z); x.beginPath(); x.arc(a.x, a.y, 1.6 * p.z, 0, N.TAU); x.fill(); });
    sym.forEach(s => { const a = at({ ...s, vy: -s.v }); x.fillStyle = rgba(C.c, .13 * s.z); x.font = `${Math.round(22 * s.z)}px Sora, sans-serif`; x.fillText(s.s, a.x, a.y); });
    x.font = "11px 'JetBrains Mono', monospace"; bits.forEach(b => { const y = (b.y + b.v * t) % 1 * (h + 200) - 100; b.b.forEach((c, i) => { x.fillStyle = rgba(C.c, .025 * (i + 1)); x.fillText(c, b.x * w, y + i * 15); }); });
  });
}
