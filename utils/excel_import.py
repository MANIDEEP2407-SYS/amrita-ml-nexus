"""Parse the case-study spreadsheet into clean project records.

The sheet has one row per student. Group-level cells (title, dataset, ...) are
merged, so they only carry a value on the first row of each group.
Columns are found by header text, so their order does not matter.
"""
from __future__ import annotations

import re
from pathlib import Path

from openpyxl import load_workbook

HEADERS = {
    "GROUPNO": "id",
    "NAMES": "name",
    "TITLE": "title",
    "DATASET NAME": "dataset_name",
    "DATASET LINK": "dataset_links",
    "METHODOLOGY": "methodology",
    "GITHUB REPO LINK": "github_url",
}
URL = re.compile(r"https?://[^\s,]+")


def tidy(value) -> str | None:
    text = re.sub(r"\s+", " ", str(value)).strip() if value is not None else ""
    return text or None


def tidy_name(value) -> str:
    """Normalise spacing and casing: 'ROHAN C' -> 'Rohan C', 'A.Akshaya' -> 'A. Akshaya'."""
    words = re.sub(r"\s*\.\s*", ". ", tidy(value) or "").split()
    return " ".join(
        w.upper() if len(w.rstrip(".")) <= 2 else w.capitalize() if w.isupper() or w.islower() else w
        for w in words
    )


def urls(value) -> list[str]:
    """Extract URLs, dropping tracking parameters added by whoever copied the link."""
    return [re.sub(r"[?&]utm_source=[^&]+", "", u) for u in URL.findall(str(value or ""))]


def read_projects(path: str | Path) -> list[dict]:
    projects: list[dict] = []
    for sheet in load_workbook(path, data_only=True):
        columns, current = None, None
        for row in sheet.iter_rows(values_only=True):
            if columns is None:
                found = {HEADERS[str(c).strip().upper()]: i for i, c in enumerate(row)
                         if c is not None and str(c).strip().upper() in HEADERS}
                if {"id", "title", "name"} <= found.keys():
                    columns = found
                continue
            cell = {k: row[i] for k, i in columns.items()}
            if cell["id"] is not None:
                method = tidy(cell.get("methodology"))
                if method and URL.fullmatch(method):
                    method = None  # a link was pasted where the methodology belongs
                repo = urls(cell.get("github_url"))
                current = {
                    "id": int(cell["id"]),
                    "title": tidy(cell["title"]),
                    "members": [],
                    "dataset": {"name": tidy(cell.get("dataset_name")),
                                "links": urls(cell.get("dataset_links"))},
                    "methodology": method,
                    "github_url": re.sub(r"\.git$", "", repo[0]) if repo else None,
                }
                projects.append(current)
            if current and tidy(cell["name"]):
                current["members"].append(tidy_name(cell["name"]))
    return projects
