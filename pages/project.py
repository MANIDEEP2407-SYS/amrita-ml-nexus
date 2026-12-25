from html import escape as e

import streamlit as st

from components import base
from utils.data_loader import TASK_VIZ, VIZ_LABELS, get_project, load_projects

project = get_project(st.query_params.get("id", ""))


def block(title: str, body: str, source: str = "") -> str:
    note = f'<p class="source">{e(source)}</p>' if source else ""
    return f'<section class="block"><h2>{e(title)}</h2>{body}{note}</section>'


def para(text) -> str:
    return f"<p>{e(text)}</p>" if text else '<p class="missing">Not provided</p>'


def tags(values) -> str:
    return f'<ul class="tags">{"".join(f"<li>{e(v)}</li>" for v in values)}</ul>' if values else para(None)


with st.container(key="sec-detail"):
    st.page_link("pages/projects.py", label="Back to Projects", icon=":material/arrow_back:")
    if project is None:
        st.html('<div class="empty"><strong>That project was not found.</strong><p>Go back to the gallery to pick one.</p></div>')
        st.stop()

    p = project
    left, right = st.columns([1.05, 1], gap="large", vertical_alignment="center")
    with left:
        draft = '<em>Draft summary, not yet reviewed by the team</em>' if p["description_status"] == "draft" else ""
        st.html(f"""<header class="detail-head"><p class="card-num">Project {p['id']:02d}<span>{e(p['domain'])}</span></p>
            <h1>{e(p['title'])}</h1><p class="lead">{e(p['description'] or 'Description not provided.')}</p>{draft}
            <p class="team"><b>Team</b>{e(', '.join(p['members']))}</p></header>""")
        with st.container(horizontal=True, key="detail-actions"):
            if p["github_url"]:
                st.link_button("Open GitHub Repository", p["github_url"], type="primary", icon=":material/code:")
            else:
                st.button("Repository Coming Soon", disabled=True, icon=":material/schedule:")
            if p["demo_url"]:
                st.link_button("Live demo", p["demo_url"], icon=":material/open_in_new:")
            else:
                st.button("No live demo yet", disabled=True, icon=":material/cloud_off:")
    with right:
        names = [p["viz"], *[TASK_VIZ[t] for t in p["tasks"] if t in TASK_VIZ]]
        views = [{"viz": v, "label": VIZ_LABELS[v]} for v in dict.fromkeys(names)]
        base.widget("visualiser", f"viz-{p['id']}", views=views, seed=p["id"])

    if p["pipeline"]:
        steps = "".join(f'<li style="--i:{i};--n:{len(p["pipeline"])}">{e(s)}</li>' for i, s in enumerate(p["pipeline"]))
        st.html(f'<section class="block wide"><h2>Workflow</h2><ol class="pipe">{steps}</ol>'
                '<p class="source">Steps named in the team’s methodology.</p></section>')

    data = p.get("dataset_used") or p["dataset"]
    data_note = f"From the team’s repository. The class spreadsheet listed: {p['dataset']['name']}." if p.get("dataset_used") else ""
    method_note = "As written in the class spreadsheet." + (
        " The finished project differs; the summary above describes it." if p.get("scope_changed") else "")
    links = "".join(f'<li><a href="{e(u)}" target="_blank" rel="noopener noreferrer">{e(u.split("//")[1].split("/")[0].removeprefix("www."))}'
                    f'{f" ({i})" if len(data["links"]) > 1 else ""}</a></li>' for i, u in enumerate(data["links"], 1))
    results = p["results"]
    result_html = (para(results) if isinstance(results, str) else
                   "<dl class='metrics'>" + "".join(f"<div><dt>{e(k)}</dt><dd>{e(str(v))}</dd></div>" for k, v in results.items()) + "</dl>"
                   if results else para(None))
    a, b = st.columns(2, gap="large")
    with a:
        st.html(block("Methodology", para(p["methodology"]), method_note if p["methodology"] else "")
                + block("Dataset", para(data["name"]) + (f'<ul class="links">{links}</ul>' if links else ""), data_note)
                + block("Problem statement", para(p["problem_statement"])) + block("Objective", para(p["objective"])))
    with b:
        found = "Found in the code of the linked repository."
        st.html(block("Learning tasks", tags(p["tasks"]))
                + block("Algorithms", tags(p["algorithms"]), found if p["algorithms"] else "")
                + block("Technologies", tags(p["technologies"]), found if p["technologies"] else "")
                + block("Results and evaluation", result_html))

    projects = load_projects()
    i = projects.index(p)
    with st.container(horizontal=True, horizontal_alignment="distribute", key="pager"):
        for q, icon, side in ((projects[i - 1], "arrow_back", "left"), (projects[(i + 1) % len(projects)], "arrow_forward", "right")):
            st.page_link("pages/project.py", label=q["title"], icon=f":material/{icon}:", icon_position=side,
                         query_params={"id": str(q["id"])})
