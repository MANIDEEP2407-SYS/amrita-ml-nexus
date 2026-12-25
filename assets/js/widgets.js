/* Small pieces: counters, the project visualiser, decorative network canvases, back-to-top. */
export default function ({ data, parentElement }) {
  const N = window.__nexus, { esc } = N, root = parentElement.querySelector(".nx-widget");
  if (!N.changed(root, data)) return;
  if (data.kind === "stats") {
    root.innerHTML = `<dl class="stats">${data.items.map(s => `<div class="stat"><dd data-count="${s.value}">${s.value}</dd><dt>${esc(s.label)}</dt></div>`).join("")}</dl>`;
    root.querySelectorAll("[data-count]").forEach(N.count);
  }
  if (data.kind === "visualiser") {
    root.innerHTML = `<figure class="visual"><div class="visual-stage"></div><div class="visual-tabs" role="group" aria-label="Choose a view">${data.views.map((v, i) => `<button aria-pressed="${!i}" data-i="${i}">${esc(v.label)}</button>`).join("")}</div><figcaption>Illustrative animation of the technique, not project data.</figcaption></figure>`;
    const stage = root.querySelector(".visual-stage"), tabs = root.querySelectorAll("button");
    const show = i => { const c = document.createElement("canvas"); c.setAttribute("role", "img"); c.setAttribute("aria-label", `Illustrative animation: ${data.views[i].label}`); stage.replaceChildren(c); N.viz(c, data.views[i].viz, data.seed); tabs.forEach((b, j) => b.setAttribute("aria-pressed", i === j)); };
    tabs.forEach(b => b.onclick = () => show(+b.dataset.i)); show(0);
  }
  if (data.kind === "html") {
    root.innerHTML = data.html;
    root.querySelectorAll("canvas[data-viz]").forEach(c => N.viz(c, c.dataset.viz, +c.dataset.seed || 1, { host: c.parentElement }));
    root.querySelectorAll("[data-top]").forEach(b => b.onclick = () => N.top());
  }
}
