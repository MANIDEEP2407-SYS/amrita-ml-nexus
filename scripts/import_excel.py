"""Merge data/projects.xlsx into data/projects.json.

    python scripts/import_excel.py

Fields present in the spreadsheet are refreshed. Everything else in the JSON
(descriptions, algorithms, results, ...) is kept, and an empty spreadsheet cell
never erases a value that was filled in by hand.
"""
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT))
from utils.excel_import import read_projects  # noqa: E402

BLANK = {
    "description": None, "description_status": "missing", "problem_statement": None,
    "objective": None, "results": None, "domain": "Other", "categories": ["Other"],
    "tasks": [], "viz": "network", "pipeline": [], "algorithms": [],
    "technologies": [], "demo_url": None,
}


def main() -> None:
    target = ROOT / "data" / "projects.json"
    known = {p["id"]: p for p in json.loads(target.read_text("utf-8"))} if target.exists() else {}
    for fresh in read_projects(ROOT / "data" / "projects.xlsx"):
        kept = known.get(fresh["id"], dict(BLANK))
        known[fresh["id"]] = {**kept, **{k: v for k, v in fresh.items() if v or k not in kept}}
    rows = [known[i] for i in sorted(known)]
    target.write_text(json.dumps(rows, ensure_ascii=False, indent=2) + "\n", "utf-8")
    print(f"{len(rows)} projects, {sum(len(r['members']) for r in rows)} students -> {target.name}")


if __name__ == "__main__":
    main()
