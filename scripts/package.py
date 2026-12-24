"""Offline consistency check and reproducible directory archives. Python 3.10+."""
from hashlib import sha256
from json import loads
from pathlib import Path
import re
import struct
from zipfile import ZIP_DEFLATED, ZipFile, ZipInfo

root = Path(__file__).resolve().parents[1]
skills = {
    "extract-pictures-from-pdf-with-purejsimage": ["SKILL.md"],
    "find-and-compare-pictures-with-purejsimage": ["SKILL.md"],
    "image-processing-with-purejsimage": ["SKILL.md", "references/photos.md", "references/samples.md"],
}
files = [root / "skills" / name / path for name, paths in skills.items() for path in paths]


def check(ok, message):
    if not ok:
        raise SystemExit(message)


def read(path):
    return loads((root / path).read_text(encoding="utf-8"))


manifest = read(".claude-plugin/plugin.json")
version = manifest["version"]
check(re.fullmatch(r"\d+\.\d+\.\d+", version), "Use a release version")
for path in ("plugin.json", ".cursor-plugin/plugin.json"):
    other = read(path)
    check(all(other.get(k) == v for k, v in manifest.items()), f"Metadata mismatch in {path}")
market = read(".claude-plugin/marketplace.json")["plugins"]
check(len(market) == 1 and market[0]["source"] == "./" and
      all(market[0][k] == manifest[k] for k in ("name", "description")), "Check Claude marketplace")
icon = root / ".claude-plugin/icon.png"
check(struct.unpack(">II", icon.read_bytes()[16:24]) == (512, 512), "Expected 512px icon")
check(set(files) == {p for p in (root / "skills").rglob("*") if p.is_file()}, "Review package contents")
for name in skills:
    front = (root / "skills" / name / "SKILL.md").read_text(encoding="utf-8").split("---\n", 2)[1].splitlines()
    check(front[0] == f"name: {name}" and front[1].startswith("description: ") and
          13 < len(front[1]) <= 1037, f"Check name or description of {name}")
for doc in [*files, *root.glob("*.md"), *root.glob("evals/**/*.md")]:
    for target in re.findall(r"\]\(([^)]+)\)", doc.read_text(encoding="utf-8")):
        if target.startswith(("https://", "#")):
            continue
        dest = (doc.parent / target.split("#")[0]).resolve()
        check(dest.is_relative_to(root) and dest.exists(), f"Missing {target} in {doc.name}")

out = root / "dist"
out.mkdir(exist_ok=True)
for kind, metadata in [("portable", ["plugin.json"]),
                       ("claude", [".claude-plugin/plugin.json", ".claude-plugin/icon.png", "README.md"])]:
    archive = out / f"purejsimage-{kind}-{version}.zip"
    contents = [*(root / p for p in metadata), root / "LICENSE", *files]
    with ZipFile(archive, "w") as z:
        for path in contents:
            check(path.resolve() == path, f"Unexpected symlink {path}")
            entry = ZipInfo(path.relative_to(root).as_posix(), (2026, 1, 1, 0, 0, 0))
            entry.create_system = 3
            entry.external_attr = 0o100644 << 16
            z.writestr(entry, path.read_bytes(), compress_type=ZIP_DEFLATED, compresslevel=9)
    with ZipFile(archive) as z:
        check(z.testzip() is None and
              z.namelist() == [path.relative_to(root).as_posix() for path in contents], f"Check archive {archive}")
    print(sha256(archive.read_bytes()).hexdigest(), archive.name)
