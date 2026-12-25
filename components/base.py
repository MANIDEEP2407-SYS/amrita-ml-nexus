"""Registers the JavaScript components. Uses st.components.v2, so scripts run in the
page itself (no iframes) and can send events back to Python."""
from __future__ import annotations

from html import escape
from pathlib import Path

import streamlit as st

ASSETS = Path(__file__).resolve().parent.parent / "assets"


def _register(name: str, html: str):
    script = "\n".join((ASSETS / "js" / f).read_text("utf-8") for f in ("engine.js", f"{name}.js"))
    return st.components.v2.component(f"nexus_{name}", html=html, js=script, isolate_styles=False)


background = _register("background", "<div hidden></div>")
hero = _register("hero", (ASSETS / "hero.html").read_text("utf-8"))
cards = _register("cards", '<div class="cards"></div>')
_widget = _register("widgets", '<div class="nx-widget"></div>')


def widget(kind: str, key: str, **data) -> None:
    _widget(data={"kind": kind, **data}, key=key)


def html_block(markup: str, key: str) -> None:
    """HTML that may contain <canvas data-viz="..."> animations or a data-top button."""
    widget("html", key, html=markup)


def load_styles() -> None:
    st.html(ASSETS / "css" / "style.css")


def section_head(title: str, text: str = "", level: int = 2) -> None:
    note = f"<p>{escape(text)}</p>" if text else ""
    st.html(f'<header class="sec-head"><h{level}>{escape(title)}</h{level}>{note}</header>')
