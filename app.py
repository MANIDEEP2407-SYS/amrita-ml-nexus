"""Amrita ML Nexus. Run with: streamlit run app.py"""
import streamlit as st

from components import base, footer, navigation
from utils.data_loader import load_site

site = load_site()
st.set_page_config(page_title=site["name"], page_icon="🧠", layout="wide", initial_sidebar_state="collapsed")

PAGES = {"home": "Home", "projects": "Projects", "project": "Project", "analytics": "Analytics",
         "about": "About", "mentor": "Mentor"}
pages = {k: st.Page(f"pages/{k}.py", title=site["name"] if k == "home" else f"{t} | {site['name']}",
                    url_path=k, default=k == "home") for k, t in PAGES.items()}
page = st.navigation(list(pages.values()), position="hidden")
current = next(k for k, p in pages.items() if p == page)

# Streamlit forgets widget values when their page is not shown. Re-assigning them
# keeps the gallery filters in place after a visit to a project page.
for key in [k for k in st.session_state if str(k).startswith("f_")]:
    st.session_state[key] = st.session_state[key]

base.load_styles()
base.background(data={"page": f"{current}{st.query_params.get('id', '')}"}, key="background")
navigation.render(site, current)
page.run()
footer.render(site)
