"""Build and smoke-test a clean skill archive and a separate offline demo archive."""

import json
import os
from pathlib import Path
import re
import subprocess
from tempfile import TemporaryDirectory
from zipfile import ZipFile, ZIP_DEFLATED

ROOT = Path(__file__).resolve().parents[1]
NAME = "svg-to-threejs-signature"
FILES = [
    "SKILL.md", "agents/openai.yaml", "LICENSE", "NOTICE",
    "package.json", "package-lock.json", "scripts/generate.mjs",
    "scripts/render-particles.js", "scripts/svg-document.mjs", "scripts/demos.mjs",
    "examples/miles.svg", "examples/merry-christmas.svg", "examples/orbital-jelly.svg",
]


def run(cwd, *args):
    env = os.environ.copy()
    # npm injects this option into lifecycle scripts but rejects it on a nested ci.
    env.pop("npm_config_allow_scripts", None)
    return subprocess.run(args, cwd=cwd, env=env, check=True, text=True, stdout=subprocess.PIPE).stdout


def build(work):
    archive = work / (NAME + ".zip")
    with ZipFile(archive, "w", ZIP_DEFLATED) as bundle:
        for file in FILES:
            data = (ROOT / file).read_bytes()
            if file == "package.json":
                package = json.loads(data)
                package["scripts"] = {key: package["scripts"][key] for key in ("generate", "demos")}
                data = json.dumps(package, indent=2).encode() + b"\n"
            bundle.writestr(f"{NAME}/{file}", data)

    with ZipFile(archive) as bundle:
        bundle.extractall(work)
    skill = work / NAME
    guide = (skill / "SKILL.md").read_text(encoding="utf-8")
    if f"name: {NAME}\n" not in guide or "$" + NAME not in (skill / "agents/openai.yaml").read_text(encoding="utf-8"):
        raise ValueError("Skill name and invocation must match the archive directory")
    for target in re.findall(r"\]\(([^)]+)\)", guide):
        if not (skill / target).is_file():
            raise ValueError(f"Missing skill reference: {target}")

    run(skill, "npm", "ci", "--omit=dev", "--ignore-scripts", "--prefer-offline", "--no-audit", "--no-fund")
    project = work / "external project"
    project.mkdir()
    cli = ("node", skill / "scripts/generate.mjs", skill / "examples/miles.svg")
    report = json.loads(run(project, *cli, "--inspect"))
    run(project, *cli, "-o", "output/miles.ts")
    paths = (project / "output/miles.ts").read_text(encoding="utf-8")
    if len(json.loads(paths.split(" = ", 1)[1].rstrip(";\n"))) != report["strokeCount"]:
        raise ValueError("Installed skill exported unexpected stroke count")

    run(skill, "npm", "run", "demos", "--", project)
    demos = work / "offline-demos.zip"
    with ZipFile(demos, "w", ZIP_DEFLATED) as bundle:
        for name in ("merry-christmas", "orbital-jelly"):
            page = project / (name + ".html")
            if "<script>" not in page.read_text(encoding="utf-8"):
                raise ValueError(f"Incomplete HTML: {name}")
            bundle.write(page, page.name)
            bundle.write(skill / "examples" / (name + ".svg"), name + ".svg")
        for file in ("LICENSE", "NOTICE"):
            bundle.write(skill / file, file)
    return archive, demos


if __name__ == "__main__":
    dist = ROOT / "dist"
    dist.mkdir(exist_ok=True)
    with TemporaryDirectory(prefix="skill build ") as temp:
        for artifact in build(Path(temp)):
            output = dist / artifact.name
            output.write_bytes(artifact.read_bytes())
            print(f"Verified {output}")
