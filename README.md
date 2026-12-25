# Amrita ML Nexus

**Where Data Meets Intelligence.** An interactive showcase of the Machine Learning (23CSE301) case studies by III CSE E, Amrita Vishwa Vidyapeetham, 2026. Faculty mentor: Bindu K. R.

Built with Streamlit, Three.js, Canvas and Plotly.

## Run it locally

Needs Python 3.10 or newer.

```bash
python -m venv .venv
.venv\Scripts\activate        # macOS or Linux: source .venv/bin/activate
pip install -r requirements.txt
streamlit run app.py
```

Tests: `pip install pytest`, then `python -m pytest`.

## Update a project

Everything the site shows about projects comes from **`data/projects.json`**. Edit it (on GitHub is fine), commit, and the site updates.

| Field | What it does |
|---|---|
| `github_url` | Repository link. `null` shows "Repository Coming Soon". |
| `description`, `description_status` | Card and page summary. Set the status to `"final"` once the team has approved the text, and the "Draft summary" label goes away. |
| `problem_statement`, `objective` | `null` shows "Not provided". |
| `results` | Text, or named metrics such as `{"Accuracy": "…", "F1-score": "…"}`. |
| `categories`, `domain`, `algorithms`, `technologies` | Feed the filters and charts. |
| `viz` | Card animation: `regression`, `boundary`, `clusters`, `neighbours`, `tree`, `forest`, `forecast`, `surface`, `projection`, `biasvariance`, `stream`, `tokens` or `network`. |
| `demo_url` | Optional live demo link. |
| `dataset_used` | Optional. The dataset the team finally used, when it differs from the spreadsheet's `dataset`. |
| `scope_changed` | Optional. `true` adds a note that the finished project differs from the spreadsheet's methodology. |

If the class spreadsheet changes, replace `data/projects.xlsx` and run `python scripts/import_excel.py`. It refreshes the spreadsheet's own fields and keeps everything else. Remove the roll number column first if the repository is public.

Course details, the mentor, and the three featured projects are in `data/site.json`. To add an official mentor photograph, put it in `static/` and set `"photo": "app/static/mentor.jpg"`.

## Where the data comes from

- **Class spreadsheet:** titles, team members, datasets, methodology, repository links.
- **Linked repositories (read December 2026):** algorithms and technologies, taken from imports and model constructors in the code, plus any live demo link.
- **Written for this site:** the short descriptions (labelled as drafts), domains and categories.

Results are not in the spreadsheet, so none are shown. The animations illustrate each technique and do not plot project data.

## Put it on GitHub

Create an empty repository on GitHub, then:

```bash
git remote add origin https://github.com/<your-username>/amrita-ml-nexus.git
git push -u origin main
```

## Deploy on Streamlit Community Cloud

1. Sign in at [share.streamlit.io](https://share.streamlit.io) with GitHub.
2. Choose **Create app**, then deploy from GitHub.
3. Pick the repository, branch `main`, main file `app.py`.
4. In advanced settings choose Python 3.12, then **Deploy**.

No secrets are needed. Each push to `main` redeploys the site.

## Structure

```
app.py                 Entry point: page setup, navigation, footer
pages/                 home, projects, project (details), analytics, about, mentor
components/            Python side of each section; base.py registers the JavaScript
assets/js/engine.js    Shared animation loop and the 13 model animations
assets/js/             hero (Three.js), background, cards, small widgets
assets/css/style.css   All styling
static/                Three.js r170 (MIT), served by the app itself
data/                  projects.json, projects.xlsx, site.json
utils/                 Data loading, filters, spreadsheet parsing
scripts/               Spreadsheet import
tests/                 Data, filter and page tests
```

One loop drives every animation. Canvases that are off-screen or in a hidden tab are not drawn, low-end devices get fewer particles, visitors who prefer reduced motion get still images, and browsers without WebGL get a Canvas version of the hero.
