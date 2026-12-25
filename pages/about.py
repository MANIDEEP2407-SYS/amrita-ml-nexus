import streamlit as st

from components import about, base
from utils.data_loader import load_projects, load_site

site, projects = load_site(), load_projects()
with st.container(key="sec-about"):
    base.section_head("About the course", f"{site['name']} collects the {site['course']} case studies of {site['class']}, "
                      f"completed in the {site['semester']} of the {site['year']} at {site['university']}.", level=1)
    about.course_panel(site, "about-course")
    about.mentor_card(site, projects, "about-mentor")
