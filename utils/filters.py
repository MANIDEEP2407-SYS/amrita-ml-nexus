"""Search, filter and sort. Pure functions, so they can be tested without Streamlit."""
from __future__ import annotations

SCOPES = {
    "Everything": lambda p: [p["title"], *p["members"], *p["algorithms"], *p["tasks"], *p["technologies"],
                             p["domain"], p["dataset"]["name"], p["methodology"], p["description"]],
    "Title": lambda p: [p["title"]],
    "Student": lambda p: p["members"],
    "Algorithm": lambda p: [*p["algorithms"], *p["tasks"]],
    "Technology": lambda p: p["technologies"],
}
ALIASES = {"svm": "support vector machine", "knn": "k-nearest neighbours", "neighbors": "neighbours",
           "sklearn": "scikit-learn", "kmeans": "k-means", "mlp": "neural network", "tsne": "t-sne"}
SORTS = ["Project number", "Title A to Z", "Title Z to A"]
REPO = ["All", "Available", "Coming soon"]


def search(projects: list[dict], query: str, scope: str = "Everything") -> list[dict]:
    """Every word of the query must appear somewhere in the chosen scope."""
    words = [ALIASES.get(w, w) for w in query.lower().split()]
    result = []
    for p in projects:
        text = " \n ".join(str(v) for v in SCOPES[scope](p) if v).lower()
        if all(w in text for w in words):
            result.append(p)
    return result


def apply(projects, query="", scope="Everything", category="All Projects", domain="All domains",
          repo="All", sort="Project number") -> list[dict]:
    found = search(projects, query, scope)
    if category != "All Projects":
        found = [p for p in found if category in p["categories"]]
    if domain != "All domains":
        found = [p for p in found if p["domain"] == domain]
    if repo in REPO[1:]:
        found = [p for p in found if bool(p["github_url"]) == (repo == "Available")]
    if sort == SORTS[0]:
        return sorted(found, key=lambda p: p["id"])
    return sorted(found, key=lambda p: p["title"].lower(), reverse=sort == SORTS[2])
