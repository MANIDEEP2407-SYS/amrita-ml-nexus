"""Run with: python -m pytest"""
import json
import re
import sys
from pathlib import Path

import pytest
from streamlit.testing.v1 import AppTest

from utils import filters
from utils.data_loader import VIZ_LABELS, summary
from utils.excel_import import read_projects, tidy_name

ROOT = Path(__file__).resolve().parent.parent
PROJECTS = json.loads((ROOT / "data" / "projects.json").read_text("utf-8"))


def test_json_matches_spreadsheet():
    sheet = {p["id"]: p for p in read_projects(ROOT / "data" / "projects.xlsx")}
    assert sheet.keys() == {p["id"] for p in PROJECTS}
    for p in PROJECTS:
        for field in ("title", "members", "dataset", "methodology"):
            assert p[field] == sheet[p["id"]][field]
        assert sheet[p["id"]]["github_url"] in (p["github_url"], None)


def test_summary():
    assert [s["value"] for s in summary(PROJECTS)][:4] == [22, 65, 22, 22]


def test_every_animation_exists():
    engine = (ROOT / "assets/js/engine.js").read_text("utf-8")
    kinds = set(re.findall(r"^  V\.(\w+) = ", engine, re.M))
    assert kinds == set(VIZ_LABELS) and {p["viz"] for p in PROJECTS} <= kinds


def test_names():
    assert [tidy_name(n) for n in ("ROHAN C", "A.Akshaya", "V .Sri nand Varma", "Amritha RS")] == \
        ["Rohan C", "A. Akshaya", "V. Sri Nand Varma", "Amritha RS"]


@pytest.mark.parametrize("options, ids", [
    ({"query": "hema", "scope": "Student"}, {8}),
    ({"query": "toxic"}, {16}),
    ({"query": "FASTAPI", "scope": "Technology"}, {3, 10}),
    ({"query": "sklearn hotel"}, {21}),
    ({"category": "Natural Language Processing"}, {16}),
    ({"repo": "Coming soon"}, set()),
    ({"domain": "Cybersecurity"}, {5, 10}),
    ({"query": "no such thing"}, set()),
])
def test_filters(options, ids):
    assert {p["id"] for p in filters.apply(PROJECTS, **options)} == ids


def test_repository_filter():
    projects = [{**p, "github_url": None} if p["id"] == 16 else p for p in PROJECTS]
    assert [p["id"] for p in filters.apply(projects, repo="Coming soon")] == [16]
    assert len(filters.apply(projects, repo="Available")) == 21


def test_sort():
    titles = [p["title"].lower() for p in filters.apply(PROJECTS, sort="Title Z to A")]
    assert titles == sorted(titles, reverse=True)


def run(app: AppTest) -> AppTest:
    # AppTest uses a fresh component registry per run, so components must register again.
    for name in [m for m in sys.modules if m.split(".")[0] == "components"]:
        del sys.modules[name]
    app.run()
    assert not app.exception
    return app


def start() -> AppTest:
    return run(AppTest.from_file(str(ROOT / "app.py"), default_timeout=30))


@pytest.mark.parametrize("page", ["home", "projects", "analytics", "about", "mentor"])
def test_pages(page):
    run(start().switch_page(f"pages/{page}.py"))


def test_every_project_page():
    app = start()
    for project_id in [*(p["id"] for p in PROJECTS), "unknown"]:
        app.query_params["id"] = str(project_id)
        run(app.switch_page("pages/project.py"))


def test_filter_widgets_and_reset():
    app = run(start().switch_page("pages/projects.py"))
    app.text_input(key="f_query").input("cyber")
    run(app)
    assert "Showing 2 of 22" in str([h.proto for h in app.get("html")])
    app.button[0].click()
    run(app)
    assert "Showing 22 of 22" in str([h.proto for h in app.get("html")])
