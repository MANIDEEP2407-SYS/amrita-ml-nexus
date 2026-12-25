"""Plotly charts. Every number is counted from the project dataset at render time."""
from __future__ import annotations

import pandas as pd
import plotly.graph_objects as go
import streamlit as st

from components import base
from utils.data_loader import UNSUPERVISED, summary, tally

INK, MUTED, GRID, SURFACE = "#E2E8F0", "#A3B1C9", "rgba(148,163,184,.14)", "#0B1120"
VIOLET, CYAN = "#8B5CF6", "#0E9FB8"


def stats(projects: list[dict], key: str) -> None:
    base.widget("stats", key, items=summary(projects))


def _bars(counts: dict, colour: str, unit: str = "projects") -> go.Figure:
    rows = sorted(counts.items(), key=lambda kv: (kv[1], kv[0]))
    labels, values = [r[0] for r in rows], [r[1] for r in rows]
    fig = go.Figure(go.Bar(
        x=values, y=labels, orientation="h", text=values, textposition="outside", cliponaxis=False,
        textfont={"color": INK, "size": 13}, marker={"color": colour, "cornerradius": 4},
        hovertemplate="<b>%{y}</b><br>%{x} " + unit + "<extra></extra>",
    ))
    fig.update_layout(
        height=70 + 32 * len(rows), bargap=.38, margin={"l": 0, "r": 36, "t": 8, "b": 8},
        paper_bgcolor="rgba(0,0,0,0)", plot_bgcolor="rgba(0,0,0,0)", dragmode=False,
        font={"family": "Inter, sans-serif", "color": MUTED, "size": 13},
        hoverlabel={"bgcolor": SURFACE, "bordercolor": colour, "font": {"color": INK}},
        xaxis={"showgrid": True, "gridcolor": GRID, "zeroline": False, "showticklabels": False, "fixedrange": True},
        yaxis={"ticksuffix": "  ", "automargin": True, "fixedrange": True},
    )
    return fig


def _panel(title: str, note: str, counts: dict, key: str, colour: str = VIOLET, unit: str = "projects") -> None:
    with st.container(key=f"panel-{key}"):
        st.html(f'<h3 class="panel-title">{title}</h3><p class="panel-note">{note}</p>')
        st.plotly_chart(_bars(counts, colour, unit), key=f"chart-{key}", config={"displayModeBar": False}, theme=None)
        with st.expander("View as table"):
            table = pd.DataFrame(sorted(counts.items(), key=lambda kv: -kv[1]), columns=["Name", unit.capitalize()])
            st.dataframe(table, hide_index=True)


def dashboard(projects: list[dict]) -> None:
    algorithms, tech = tally(projects, "algorithms"), tally(projects, "technologies")
    scanned = sum(bool(p["algorithms"]) for p in projects)
    left, right = st.columns(2, gap="medium")
    with left:
        _panel("Projects by category", "A project can belong to more than one category.",
               tally(projects, "categories"), "categories")
        _panel("Most used algorithms", f"Found in the code of {scanned} linked repositories.", algorithms, "algorithms")
    with right:
        _panel("Projects by domain", "Each project has one domain.", tally(projects, "domain"), "domains", CYAN)
        unsup = sum(n for a, n in algorithms.items() if a in UNSUPERVISED)
        _panel("Supervised vs unsupervised", "Algorithm uses across all projects, counted once per project.",
               {"Supervised": algorithms.total() - unsup, "Unsupervised": unsup}, "learning", CYAN, "uses")
        _panel("Technology distribution", f"Found in the code of {scanned} linked repositories.", tech, "tech", CYAN)
        ready = sum(bool(p["github_url"]) for p in projects)
        _panel("Repository availability", "Links supplied in the class spreadsheet.",
               {"Available": ready, "Coming soon": len(projects) - ready}, "repos", CYAN)
