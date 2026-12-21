"""Build the offline quiz and the browsable outcome catalogue using only Python."""
from pathlib import Path
from collections import Counter
import base64
import json

ROOT = Path(__file__).resolve().parent


def read(name):
    return (ROOT / name).read_text(encoding="utf-8")


def load(name):
    return json.loads(read(f"data/{name}.json"))


def pack(value):
    # JSON is embedded directly in an HTML script element.
    return json.dumps(value, ensure_ascii=False, separators=(",", ":")).replace("</", "<\\/")


def render(template, **fields):
    text = read(f"src/{template}")
    for name, value in fields.items():
        key = "@@" + name
        if key not in text:
            raise ValueError(f"Missing {key} in {template}")
        text = text.replace(key, value)
    if "@@" in text:
        raise ValueError(f"Unresolved placeholder in {template}")
    return text


def build():
    dimensions, tasks = load("dimensions"), load("experiences")
    jobs, questions, samples = load("jobs"), load("questions"), load("work-samples")
    companies = load("companies")
    ids = {row["id"] for row in jobs}
    counts = Counter(a[0] for q in questions for a in q[1:])
    assert counts == Counter({k: 4 for k in dimensions})
    assert len(ids) == len(jobs)
    assert all(len(j["tags"]) == 3 and set(j["tags"]) <= dimensions.keys() for j in jobs)
    assert all(row["url"].startswith("https://") for row in jobs + companies)
    assert all(set(it["ids"]) <= ids for g in tasks for it in g["items"])
    assert all(len(q) == 7 and 0 <= int(q[5]) <= 2 for q in samples)
    data = dict(R=dict(d=dimensions, tests=samples), Q=questions, C=companies,
                J=jobs, M=load("majors"), G=load("graduate"))
    qr = base64.b64encode((ROOT / "assets/qr.png").read_bytes()).decode("ascii")
    mascot = read("assets/mascot.svg")
    js = read("src/app.js").replace("EXPERIENCE_CATALOG", pack(tasks))
    avatar = base64.b64encode((ROOT / "assets/creator.jpg").read_bytes()).decode("ascii")
    creator = render("creator.html", avatar=avatar)
    creator_style = read("src/creator.css")
    quiz = render("page.html", style=read("src/app.css") + creator_style,
                  creator=creator, mascot=mascot,
                  data=pack(data), code=js, qr=qr)
    catalogue = render("results.html", mascot=mascot,
                       creator=creator, creditStyle=creator_style,
                       data=pack(dict(d=dimensions, jobs=jobs)))
    for name, text in (("index.html", quiz), ("results.html", catalogue)):
        (ROOT / name).write_bytes(text.encode("utf-8"))
    print(f'{len(jobs)} roles, {len(dimensions)} directions, {len(questions)+len(samples)+6} questions')


if __name__ == "__main__":
    build()
