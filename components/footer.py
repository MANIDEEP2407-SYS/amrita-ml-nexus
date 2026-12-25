from html import escape as e

from components import base


def render(site: dict) -> None:
    base.html_block(f"""<footer class="foot"><canvas data-viz="network" data-seed="9" aria-hidden="true"></canvas>
      <div><strong>{e(site['name'])}</strong><span>{e(site['course'])} Project Showcase</span></div>
      <div><span>{e(site['class'])} | {e(site['academic_year'])}</span><span>{e(site['university'])}</span>
      <span>Faculty Mentor: {e(site['mentor']['name'])}</span></div>
      <button class="btn ghost" data-top>Back to Top</button></footer>""", "footer")
