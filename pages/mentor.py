import streamlit as st

from components import about, base
from utils.data_loader import load_projects, load_site

site, projects = load_site(), load_projects()
with st.container(key="sec-mentorpage"):
    base.section_head("Faculty mentor", f"The {site['course']} course for {site['class']} is guided by {site['mentor']['name'].rstrip('.')}.", level=1)
    about.mentor_card(site, projects, "mentor-card")
    st.page_link("pages/projects.py", label="See the projects", icon=":material/arrow_forward:", icon_position="right")
