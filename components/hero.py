import streamlit as st

from components import base
from utils.data_loader import tally


def render(site: dict, projects: list[dict]) -> None:
    keywords = [*tally(projects, "tasks"), *[a for a, _ in tally(projects, "algorithms").most_common(6)]]
    event = base.hero(
        data={"name": site["name"].upper(), "tagline": site["tagline"], "intro": site["intro"],
              "keywords": keywords},
        key="hero", on_go_change=lambda: None,
    )
    if event.go:
        st.switch_page(f"pages/{event.go}.py")
