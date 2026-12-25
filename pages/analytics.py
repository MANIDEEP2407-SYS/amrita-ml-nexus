import streamlit as st

from components import analytics, base
from utils.data_loader import load_projects

projects = load_projects()
with st.container(key="sec-analytics"):
    base.section_head("Analytics", "What the class built, counted live from the project data.", level=1)
    analytics.stats(projects, "analytics-stats")
    analytics.dashboard(projects)
