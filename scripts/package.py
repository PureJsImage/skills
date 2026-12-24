"""Offline consistency check and reproducible directory archives. Python 3.10+.

The skills in skills/ are the source. Run with --sync to copy them, the license and the icon
into the folder that the Claude directory lists.
"""
from hashlib import sha256
from json import loads
from pathlib import Path
import re
import shutil
import struct
import sys
from zipfile import ZIP_DEFLATED, ZipFile, ZipInfo

root = Path(__file__).resolve().parents[1]
plugin = root / "plugins/purejsimage"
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


manifest = read("plugins/purejsimage/.claude-plugin/plugin.json")
version = manifest["version"]
check(re.fullmatch(r"\d+\.\d+\.\d+", version), "Use a release version")
for path in ("plugin.json", ".cursor-plugin/plugin.json"):
    other = read(path)
    check(all(other.get(k) == v for k, v in manifest.items()), f"Metadata mismatch in {path}")
market = read(".claude-plugin/marketplace.json")["plugins"]
check(len(market) == 1 and market[0]["source"] == "./plugins/purejsimage" and
      all(market[0][k] == manifest[k] for k in ("name", "description")), "Check Claude marketplace")
icon = root / ".claude-plugin/icon.png"
portable_icon = root / "assets/icon.png"
check(struct.unpack(">II", icon.read_bytes()[16:24]) == (512, 512), "Expected 512px icon")
check(set(files) == {p for p in (root / "skills").rglob("*") if p.is_file()}, "Review package contents")
copies = [*files, root / "LICENSE", icon]
if "--sync" in sys.argv[1:]:
    portable_icon.parent.mkdir(exist_ok=True)
    check(portable_icon.resolve() == portable_icon, "Unexpected symlink in assets/icon.png")
    shutil.copyfile(icon, portable_icon)
    shutil.rmtree(plugin / "skills", ignore_errors=True)
    for path in copies:
        target = plugin / path.relative_to(root)
        target.parent.mkdir(parents=True, exist_ok=True)
        shutil.copyfile(path, target)
check(portable_icon.is_file() and portable_icon.read_bytes() == icon.read_bytes(),
      "Run python3 scripts/package.py --sync to refresh assets/icon.png")
# The directory refuses scripts, test files and links, so the folder holds nothing else.
own = {plugin / "README.md", plugin / ".claude-plugin/plugin.json"}
check({p for p in plugin.rglob("*") if not p.is_dir()} == own | {plugin / p.relative_to(root) for p in copies},
      "Review the files in plugins/purejsimage")
for path in copies:
    copy = plugin / path.relative_to(root)
    check(not copy.is_symlink() and copy.read_bytes() == path.read_bytes(),
          f"Run python3 scripts/package.py --sync, {path.relative_to(root)} differs")
for name in skills:
    front = (root / "skills" / name / "SKILL.md").read_text(encoding="utf-8").split("---\n", 2)[1].splitlines()
    check(front[0] == f"name: {name}" and front[1].startswith("description: ") and
          13 < len(front[1]) <= 1037, f"Check name or description of {name}")
for doc in [*files, plugin / "README.md", *root.glob("*.md"), *root.glob("evals/**/*.md")]:
    for target in re.findall(r"\]\(([^)]+)\)", doc.read_text(encoding="utf-8")):
        if target.startswith(("https://", "#")):
            continue
        dest = (doc.parent / target.split("#")[0]).resolve()
        check(dest.is_relative_to(root) and dest.exists(), f"Missing {target} in {doc.name}")

out = root / "dist"
out.mkdir(exist_ok=True)
for kind, base, metadata in [("portable", root, ["plugin.json", "assets/icon.png"]),
                             ("claude", plugin, [".claude-plugin/plugin.json", ".claude-plugin/icon.png", "README.md"])]:
    archive = out / f"purejsimage-{kind}-{version}.zip"
    contents = [base / p for p in [*metadata, "LICENSE", *(f.relative_to(root) for f in files)]]
    with ZipFile(archive, "w") as z:
        for path in contents:
            check(path.resolve() == path, f"Unexpected symlink {path}")
            entry = ZipInfo(path.relative_to(base).as_posix(), (2026, 1, 1, 0, 0, 0))
            entry.create_system = 3
            entry.external_attr = 0o100644 << 16
            z.writestr(entry, path.read_bytes(), compress_type=ZIP_DEFLATED, compresslevel=9)
    with ZipFile(archive) as z:
        check(z.testzip() is None and
              z.namelist() == [path.relative_to(base).as_posix() for path in contents], f"Check archive {archive}")
    print(sha256(archive.read_bytes()).hexdigest(), archive.name)
