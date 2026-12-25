"""Cached access to the project dataset and site settings."""
from __future__ import annotations

import json
from collections import Counter
from pathlib import Path

import streamlit as st

ROOT = Path(__file__).resolve().parent.parent

# Label shown for each animation, and the technique views offered on a project page.
VIZ_LABELS = {
    "regression": "Regression plane", "boundary": "Decision boundary", "clusters": "K-Means clustering",
    "neighbours": "K-Nearest Neighbours", "tree": "Decision tree", "forest": "Random forest",
    "forecast": "Time series forecast", "surface": "Demand surface", "projection": "Dimensionality reduction",
    "biasvariance": "Bias and variance", "stream": "Traffic classification", "tokens": "Text embeddings",
    "network": "Machine learning",
}
TASK_VIZ = {"Regression": "regression", "Classification": "boundary", "Clustering": "clusters",
            "Dimensionality Reduction": "projection"}
UNSUPERVISED = {"K-Means", "Hierarchical Clustering", "DBSCAN", "PCA", "t-SNE"}


def _stamp(name: str) -> float:
    return (ROOT / "data" / name).stat().st_mtime


@st.cache_data(show_spinner=False)
def _read(name: str, stamp: float):
    return json.loads((ROOT / "data" / name).read_text("utf-8"))


def load_projects() -> list[dict]:
    """All projects. Editing data/projects.json is picked up without a restart."""
    return _read("projects.json", _stamp("projects.json"))


def load_site() -> dict:
    return _read("site.json", _stamp("site.json"))


def get_project(project_id) -> dict | None:
    return next((p for p in load_projects() if str(p["id"]) == str(project_id)), None)


def summary(projects: list[dict]) -> list[dict]:
    values = {
        "ML projects": len(projects),
        "Student contributors": sum(len(p["members"]) for p in projects),
        "Project teams": len({p["id"] for p in projects if p["members"]}),
        "GitHub repositories": sum(bool(p["github_url"]) for p in projects),
        "ML categories": len(tally(projects, "categories")),
    }
    return [{"label": k, "value": v} for k, v in values.items()]


def tally(projects: list[dict], field: str) -> Counter:
    """How many projects carry each value of a list (or single-value) field."""
    return Counter(v for p in projects for v in (p[field] if isinstance(p[field], list) else [p[field]]))
