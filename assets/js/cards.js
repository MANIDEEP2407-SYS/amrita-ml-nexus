export default function ({ data, parentElement, setTriggerValue }) {
  const N = window.__nexus, { esc } = N, root = parentElement.querySelector(".cards"); root.__open = id => setTriggerValue("open", id);
  if (!N.changed(root, data)) return;
  const GH = '<svg viewBox="0 0 16 16" aria-hidden="true"><path fill="currentColor" d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38v-1.33c-2.23.48-2.7-1.07-2.7-1.07-.36-.92-.89-1.17-.89-1.17-.73-.5.05-.49.05-.49.81.06 1.23.83 1.23.83.72 1.23 1.88.87 2.34.67.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82a7.6 7.6 0 0 1 4 0c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48v2.19c0 .21.15.46.55.38A8 8 0 0 0 16 8c0-4.42-3.58-8-8-8z"/></svg>';
  root.innerHTML = data.projects.map((p, i) => `
    <article class="card" style="--i:${Math.min(i, 8)}"><div class="card-in">
      <div class="card-viz"><canvas data-viz="${esc(p.viz)}" data-seed="${p.id}" role="img" aria-label="Illustrative animation: ${esc(p.viz_label)}"></canvas><span class="viz-label">${esc(p.viz_label)}</span></div>
      <div class="card-body">
        <p class="card-num">Project ${String(p.id).padStart(2, "0")}<span>${esc(p.domain)}</span></p>
        <h3><a href="project?id=${p.id}" data-open="${p.id}">${esc(p.title)}</a></h3>
        <p class="card-desc">${esc(p.description || "Description not provided.")}${p.draft ? ' <em title="Written from the spreadsheet entry. Not yet reviewed by the team.">Draft summary</em>' : ""}</p>
        <p class="card-tasks">${p.tasks.map(esc).join(" · ")}</p>
        <ul class="tags">${p.tech.length ? p.tech.map(t => `<li>${esc(t)}</li>`).join("") + (p.more ? `<li class="more">+${p.more}</li>` : "") : '<li class="none">Technologies not provided</li>'}</ul>
        <p class="card-team">${p.members.map(esc).join(", ")}</p>
        <div class="card-act"><button class="btn primary" data-open="${p.id}" aria-label="View project: ${esc(p.title)}">View Project</button>
        ${p.github_url ? `<a class="btn github" href="${esc(p.github_url)}" target="_blank" rel="noopener noreferrer" aria-label="GitHub repository for ${esc(p.title)} (opens in a new tab)">${GH}Repository</a>` : `<span class="btn soon">${GH}Repository Coming Soon</span>`}</div>
      </div></div></article>`).join("");
  root.querySelectorAll("[data-open]").forEach(b => b.onclick = e => { if (e.ctrlKey || e.metaKey || e.shiftKey) return; e.preventDefault(); root.__open(+b.dataset.open); });
  root.querySelectorAll(".card").forEach(card => {
    const cv = card.querySelector("canvas"); N.viz(cv, cv.dataset.viz, +cv.dataset.seed, { host: card });
    if (N.still.matches || !matchMedia("(hover: hover)").matches) return;
    card.onpointermove = e => { const b = card.getBoundingClientRect(), x = (e.clientX - b.left) / b.width, y = (e.clientY - b.top) / b.height; const set = (k, v) => card.style.setProperty(k, v); set("--rx", `${((.5 - y) * 7).toFixed(2)}deg`); set("--ry", `${((x - .5) * 9).toFixed(2)}deg`); set("--mx", `${(x * 100).toFixed(1)}%`); set("--my", `${(y * 100).toFixed(1)}%`); };
    card.onpointerleave = () => { card.style.setProperty("--rx", "0deg"); card.style.setProperty("--ry", "0deg"); };
  });
}
