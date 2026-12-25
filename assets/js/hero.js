export default function ({ data, parentElement, setTriggerValue }) {
  const N = window.__nexus, root = parentElement.querySelector(".hero"); root.__go = v => setTriggerValue("go", v);
  if (root.__ready) return; root.__ready = 1;
  root.querySelector(".hero-title").innerHTML = data.name.split(" ").map((w, i) => `<span class="w" style="--i:${i}">${N.esc(w)}</span>`).join(" ");
  root.querySelector(".hero-tag").textContent = data.tagline; root.querySelector(".hero-intro").textContent = data.intro;
  root.querySelector("[data-go=projects]").onclick = () => root.__go("projects");
  root.querySelector("[data-go=about]").onclick = () => { const el = document.querySelector(".st-key-about"); el ? el.scrollIntoView({ behavior: N.still.matches ? "instant" : "smooth" }) : root.__go("about"); };

  /* typewriter over the methods that appear in the dataset */
  const tw = root.querySelector(".type-word"), words = data.keywords;
  if (N.still.matches) tw.textContent = words[0];
  else { let w = 0, n = 0, del = false; const step = () => { if (!tw.isConnected) return; const s = words[w]; n += del ? -1 : 1; tw.textContent = s.slice(0, n); let d = del ? 28 : 62; if (!del && n === s.length) { del = true; d = 1700; } else if (del && !n) { del = false; w = (w + 1) % words.length; d = 260; } setTimeout(step, d); }; step(); }

  const stage = root.querySelector(".hero-stage"), done = () => root.classList.add("is-live");
  const fallback = () => { root.classList.add("is-flat"); stage.replaceChildren(); const c = document.createElement("canvas"); stage.append(c); N.viz(c, "network", 1, { host: root }); done(); };
  const webgl = () => { try { return !!document.createElement("canvas").getContext("webgl2"); } catch { return false; } };
  if (!webgl()) return fallback();
  /* fetched as text: Streamlit's static server may not label .js as a module */
  const load = () => (window.__three ||= fetch(new URL("app/static/three.module.min.js", document.baseURI)).then(r => { if (!r.ok) throw Error(r.status); return r.text(); })
    .then(s => import(URL.createObjectURL(new Blob([s], { type: "text/javascript" })))));
  load().then(T => scene(T)).then(done).catch(e => { console.warn("3D fallback:", e); window.__three = null; fallback(); });

  function scene(T) {
    const gl = new T.WebGLRenderer({ antialias: !N.lowEnd, alpha: true, powerPreference: "high-performance" }); gl.setPixelRatio(Math.min(devicePixelRatio, N.lowEnd ? 1.25 : 1.75));
    stage.replaceChildren(gl.domElement); const S = new T.Scene(), cam = new T.PerspectiveCamera(42, 1, .1, 100), G = new T.Group(); S.add(G); S.fog = new T.Fog(0x050816, 11, 22);
    const glow = (() => { const c = document.createElement("canvas"); c.width = c.height = 64; const x = c.getContext("2d"), g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, "rgba(255,255,255,1)"); g.addColorStop(.2, "rgba(255,255,255,.75)"); g.addColorStop(.5, "rgba(255,255,255,.16)"); g.addColorStop(1, "rgba(255,255,255,0)"); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return new T.CanvasTexture(c); })();
    const L = [6, 12, 14, 12, 8, 3], col = [0x22d3ee, 0x3b82f6, 0x8b5cf6, 0x8b5cf6, 0xa855f7, 0xec4899].map(c => new T.Color(c)), r = N.rng(5), nodes = [];
    L.forEach((n, l) => { for (let i = 0; i < n; i++) { const a = i * 2.39996 + l * .8, R = n < 4 ? .75 : .5 + 1.75 * Math.sqrt((i + .5) / n); nodes.push({ l, v: new T.Vector3((l - 2.5) * 1.75, Math.sin(a) * R, Math.cos(a) * R), f: r() * 6 }); } });
    const edges = []; nodes.forEach((a, i) => nodes.map((b, j) => ({ j, b, d: a.v.distanceTo(b.v) })).filter(o => o.b.l === a.l + 1).sort((p, q) => p.d - q.d).slice(0, 6).forEach(o => edges.push([i, o.j])));
    const pos = [], cc = []; edges.forEach(([a, b]) => { pos.push(...nodes[a].v, ...nodes[b].v); cc.push(...col[nodes[a].l].toArray(), ...col[nodes[b].l].toArray()); });
    const buf = (p, c) => { const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(p, 3)); if (c) g.setAttribute("color", new T.Float32BufferAttribute(c, 3)); return g; };
    const add = { transparent: true, depthWrite: false, blending: T.AdditiveBlending };
    G.add(new T.LineSegments(buf(pos, cc), new T.LineBasicMaterial({ ...add, vertexColors: true, opacity: .3 })));
    const ball = new T.InstancedMesh(new T.IcosahedronGeometry(.105, 2), new T.MeshStandardMaterial({ roughness: .25, metalness: .35, emissive: 0x2a1d6b, emissiveIntensity: .9 }), nodes.length), M = new T.Matrix4();
    nodes.forEach((n, i) => { ball.setMatrixAt(i, M.makeTranslation(n.v)); ball.setColorAt(i, col[n.l]); }); G.add(ball);
    const halo = new T.Points(buf(nodes.flatMap(n => [...n.v]), nodes.flatMap(n => col[n.l].toArray())), new T.PointsMaterial({ ...add, map: glow, size: .85, vertexColors: true, opacity: .75 })); G.add(halo);
    const K = N.lowEnd ? 40 : 90, sig = N.range(K, () => ({ e: Math.floor(r() * edges.length), u: r(), s: .35 + r() * .5 })), sg = buf(new Array(K * 3).fill(0)); G.add(new T.Points(sg, new T.PointsMaterial({ ...add, map: glow, size: .34, color: 0xdff9ff })));
    const D = N.lowEnd ? 160 : 420, dust = new T.Points(buf(N.range(D * 3, i => (r() - .5) * [20, 11, 12][i % 3]), N.range(D, () => col[Math.floor(r() * 6)].toArray()).flat()), new T.PointsMaterial({ ...add, map: glow, size: .1, vertexColors: true, opacity: .8 })); S.add(dust);
    S.add(new T.AmbientLight(0x8899ff, 1.1)); const k1 = new T.PointLight(0x22d3ee, 60, 30), k2 = new T.PointLight(0xec4899, 50, 30); k1.position.set(-5, 4, 6); k2.position.set(6, -3, 5); S.add(k1, k2);
    let mx = 0, my = 0, ox = 0, oy = 0, W = 0, H = 0, prev = 0; root.addEventListener("pointermove", e => { const b = root.getBoundingClientRect(); mx = (e.clientX - b.left) / b.width - .5; my = (e.clientY - b.top) / b.height - .5; }, { passive: true });
    const p = sg.attributes.position, v = new T.Vector3();
    const item = N.add(gl.domElement, now => {
      const w = stage.clientWidth, h = stage.clientHeight; if (!w) return;
      if (w !== W || h !== H) { W = w; H = h; gl.setSize(w, h, false); cam.aspect = w / h; const wide = w > 900; cam.position.z = wide ? 14.5 : 17; G.position.set(wide ? 4.1 : 0, wide ? .2 : 2.3, 0); cam.updateProjectionMatrix(); }
      const t = N.still.matches ? 4 : now / 1000, dt = Math.min(.05, t - prev || .016); prev = t; ox += (mx - ox) * .05; oy += (my - oy) * .05;
      G.rotation.set(.18 + oy * .45 + Math.sin(t * .3) * .08, -.5 + Math.sin(t * .16) * .55 + ox * .7, Math.sin(t * .2) * .04);
      dust.rotation.y = t * .018 + ox * .1; dust.position.y = -oy * .5; halo.material.size = .85 + Math.sin(t * 1.8) * .08;
      sig.forEach((s, i) => { s.u += dt * s.s; if (s.u > 1) { s.u = 0; const end = edges[s.e][1], next = edges.map((e, k) => e[0] === end ? k : -1).filter(k => k >= 0); s.e = next.length ? next[Math.floor(Math.random() * next.length)] : Math.floor(Math.random() * 36); } const [a, b] = edges[s.e]; v.lerpVectors(nodes[a].v, nodes[b].v, s.u); p.setXYZ(i, v.x, v.y, v.z); }); p.needsUpdate = true;
      cam.position.x = ox * .8; cam.lookAt(0, 0, 0); gl.render(S, cam);
    });
    /* free the GPU when the visitor leaves the page */
    const gone = setInterval(() => { if (!gl.domElement.isConnected) { clearInterval(gone); item && gl.dispose(); gl.forceContextLoss(); } }, 3000);
  }
}
