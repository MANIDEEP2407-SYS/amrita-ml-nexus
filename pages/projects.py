import streamlit as st

from components import base, project_card
from utils import filters
from utils.data_loader import load_projects, tally

DEFAULTS = {"f_query": "", "f_scope": "Everything", "f_category": "All Projects", "f_domain": "All domains",
            "f_repo": "All", "f_sort": filters.SORTS[0]}


def reset() -> None:
    st.session_state.update(DEFAULTS)


for key, value in DEFAULTS.items():
    st.session_state.setdefault(key, value)

projects = load_projects()
with st.container(key="sec-gallery"):
    base.section_head("Project gallery", "Search and filter every case study from the class.", level=1)
    with st.container(key="filters"):
        a, b = st.columns([3, 1])
        a.text_input("Search", key="f_query", placeholder="Try a title, student, algorithm or technology")
        b.selectbox("Search in", list(filters.SCOPES), key="f_scope")
        c, d, e, f, g = st.columns([1.3, 1.3, 1.1, 1.1, .8], vertical_alignment="bottom")
        c.selectbox("Category", ["All Projects", *[k for k, _ in tally(projects, "categories").most_common()]], key="f_category")
        d.selectbox("Domain", ["All domains", *sorted(tally(projects, "domain"))], key="f_domain")
        e.selectbox("Repository", filters.REPO, key="f_repo")
        f.selectbox("Sort by", filters.SORTS, key="f_sort")
        g.button("Reset filters", on_click=reset, width="stretch")

    found = filters.apply(projects, **{k[2:]: st.session_state[k] for k in DEFAULTS})
    st.html(f'<p class="count" role="status">Showing {len(found)} of {len(projects)} projects</p>')
    if found:
        project_card.render_grid(found, "gallery-cards")
    else:
        st.html('<div class="empty"><strong>No projects match these filters.</strong>'
                '<p>Try a shorter search, or search in Everything.</p></div>')
