"""University, course and mentor sections, shared by the home, about and mentor pages."""
from html import escape as e

from components import base


def course_panel(site: dict, key: str) -> None:
    layers = [
        ("University", site["university"], ""),
        ("Department", site["department"].removeprefix("Department of "), ""),
        ("Class", site["class"], f"{site['year']}, {site['semester']}"),
        ("Course", site["course"], f"Course code {site['course_code']}"),
        ("Academic year", site["academic_year"], ""),
        ("Faculty mentor", site["mentor"]["name"], site["mentor"]["role"]),
    ]
    items = "".join(f'<li style="--i:{i}"><span>{e(k)}</span><strong>{e(v)}</strong>{f"<small>{e(n)}</small>" if n else ""}</li>'
                    for i, (k, v, n) in enumerate(layers))
    base.html_block(f'<ol class="layers">{items}</ol>', key)


def mentor_card(site: dict, projects: list[dict], key: str) -> None:
    m = site["mentor"]
    if m.get("photo"):
        face = f'<img src="{e(m["photo"])}" alt="{e(m["name"])}">'
    else:
        face = f'<span aria-hidden="true">{e("".join(w[0] for w in m["name"].split()))}</span>'
    students = sum(len(p["members"]) for p in projects)
    base.html_block(f"""<section class="mentor"><canvas data-viz="network" data-seed="3" aria-hidden="true"></canvas>
      <div class="mentor-face">{face}</div>
      <div class="mentor-copy"><p>Faculty Mentor</p><h3>{e(m['name'])}</h3><strong>{e(m['role'])}</strong>
      <span>{e(site['department'])}</span><span>{e(site['university'])}</span>
      <small>Mentoring {len(projects)} projects by {students} students of {e(site['class'])}</small></div></section>""", key)
