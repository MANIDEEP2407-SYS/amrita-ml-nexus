import streamlit as st

from components import base
from utils.data_loader import VIZ_LABELS

COMMON = ["Python", "scikit-learn", "Pandas", "NumPy", "Matplotlib", "Seaborn", "SciPy", "Jupyter"]


def _card(p: dict, shown: int = 5) -> dict:
    # Lead with Python and scikit-learn, then whatever sets this project apart.
    lead = [t for t in p["technologies"] if t in COMMON[:2]]
    rest = sorted((t for t in p["technologies"] if t not in lead),
                  key=lambda t: COMMON.index(t) if t in COMMON else -1)
    tech = lead + rest
    return {
        "id": p["id"], "title": p["title"], "description": p["description"],
        "draft": p["description_status"] == "draft", "domain": p["domain"], "tasks": p["tasks"],
        "members": p["members"], "github_url": p["github_url"], "viz": p["viz"],
        "viz_label": VIZ_LABELS.get(p["viz"], "Machine learning"),
        "tech": tech[:shown], "more": max(0, len(tech) - shown),
    }


def render_grid(projects: list[dict], key: str) -> None:
    event = base.cards(data={"projects": [_card(p) for p in projects]}, key=key, on_open_change=lambda: None)
    if event.open:
        st.switch_page("pages/project.py", query_params={"id": str(event.open)})
