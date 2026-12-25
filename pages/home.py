import streamlit as st

from components import about, analytics, base, hero, project_card
from utils.data_loader import get_project, load_projects, load_site

site, projects = load_site(), load_projects()
hero.render(site, projects)

with st.container(key="sec-stats"):
    analytics.stats(projects, "home-stats")

with st.container(key="sec-featured"):
    base.section_head("Start with three", "One project on model theory, one on language, one on tree ensembles.")
    project_card.render_grid([p for i in site["featured"] if (p := get_project(i))], "featured-cards")
    st.page_link("pages/projects.py", label=f"See all {len(projects)} projects", icon=":material/arrow_forward:", icon_position="right")

with st.container(key="about"):
    base.section_head("About the course", f"{site['course']} at {site['university']}, {site['year']} – {site['semester']}.")
    about.course_panel(site, "home-course")

with st.container(key="sec-mentor"):
    about.mentor_card(site, projects, "home-mentor")
