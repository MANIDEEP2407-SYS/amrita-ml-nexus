import streamlit as st

from components import base

ITEMS = [("home", "Home"), ("projects", "Projects"), ("analytics", "Analytics"), ("about", "About"), ("mentor", "Mentor")]
LOGO = """<div class="brand" aria-label="{name}"><svg viewBox="0 0 40 40" aria-hidden="true">
<g class="wires"><path d="M8 12 20 7 32 14M8 12 20 20 32 14M8 12 20 33M8 28 20 7M8 28 20 20 32 27M8 28 20 33 32 27M20 7 32 27M20 33 32 14"/></g>
<g class="nodes"><circle cx="8" cy="12" r="3"/><circle cx="8" cy="28" r="3"/><circle cx="20" cy="7" r="3"/><circle cx="20" cy="20" r="3"/><circle cx="20" cy="33" r="3"/><circle cx="32" cy="14" r="3"/><circle cx="32" cy="27" r="3"/></g></svg>
<span>{name}</span></div>"""


def render(site: dict, active: str) -> None:
    active = "projects" if active == "project" else active
    with st.container(key="nav", horizontal=True, vertical_alignment="center"):
        base.html_block(LOGO.format(name=site["name"]), "brand")
        with st.container(key="navlinks", horizontal=True, width="content", gap="small"):
            for page, label in ITEMS:
                with st.container(key=f"nav-{page}-{'on' if page == active else 'off'}", width="content"):
                    st.page_link(f"pages/{page}.py", label=label)
