"""Check PureJsImage's portable ZIP against this checkout before uploading it.

Requires PyYAML and Pillow. The Platform runs its own scans and verifies the publisher.
"""
import argparse
import io
import json
import re
import stat
import unicodedata
from pathlib import Path, PurePosixPath
from urllib.parse import urlsplit
from zipfile import BadZipFile, ZipFile

import yaml
from PIL import Image

root = Path(__file__).resolve().parents[1]


def check(ok, message):
    if not ok:
        raise ValueError(message)


def text(value, limit, label, multiline=False):
    check(isinstance(value, str) and value.strip(), f"{label} must be nonblank text")
    check(len(value) <= limit, f"{label} exceeds {limit} characters")
    for char in value:
        if multiline and char == "\n":
            continue
        check(unicodedata.category(char) not in {"Cc", "Cf", "Zl", "Zp"}, f"Unsupported character in {label}")


def prompts(values, count, limit, label, multiline=False):
    check(isinstance(values, list) and 0 < len(values) <= count, f"Expected 1 to {count} {label}s")
    seen = set()
    for value in values:
        text(value, limit, label, multiline)
        if not multiline:
            check("@" not in value, "Remove app mentions from starter prompts")
        key = " ".join(unicodedata.normalize("NFKC", value).split())
        check(key not in seen, f"Duplicate {label}")
        seen.add(key)


def check_listing(manifest):
    check(manifest["$schema"] == "https://agent-plugins.org/schemas/1.0.0/plugin.schema.json",
          "Unexpected portable manifest schema")
    check(manifest["name"] == "purejsimage", "Unexpected plugin name")
    check(re.fullmatch(r"(?:0|[1-9][0-9]*)(?:\.(?:0|[1-9][0-9]*)){2}", manifest["version"]),
          "Expected a release version")
    text(manifest["description"], 1024, "description")
    text(manifest["author"]["name"], 80, "author.name")
    check(not {"skills", "mcpServers", "interface", "apps"}.intersection(manifest),
          "Unexpected top-level component field")
    meta = manifest["extensions"]["com.openai"]
    check("apps" not in meta, "Remove private app bindings")
    listing = meta["interface"]
    for field, limit in (("displayName", 30), ("shortDescription", 30), ("longDescription", 4000),
                         ("developerName", 80)):
        text(listing[field], limit, field, multiline=field == "longDescription")
    check(listing["developerName"] == manifest["author"]["name"], "Publisher differs from author")
    check(listing["category"] == "Developer Tools", "Check the PureJsImage category")
    prompts(listing["defaultPrompt"], 3, 128, "starter prompt")
    for field in ("websiteURL", "supportURL", "privacyPolicyURL", "termsOfServiceURL"):
        if field not in listing:
            continue
        value = listing[field]
        text(value, 1024, field)
        url = urlsplit(value)
        check(url.scheme == "https" and url.hostname and url.username is None and
              not any(c.isspace() for c in value), f"Invalid {field}")
    for field in ("logo", "composerIcon"):
        check(listing[field] == "./assets/icon.png", f"Check {field} path")

    # These publication choices are specific to this project.
    review = meta["review"]
    check(set(review) == {"prompts", "commerce", "commerce_description"}, "Unexpected review fields")
    prompts(review["prompts"], 20, 4000, "review prompt", multiline=True)
    check(review["commerce"] is False, "PureJsImage is free with no purchases")
    text(review["commerce_description"], 4000, "commerce_description", multiline=True)
    publication = meta["publication"]
    text(publication["release_notes"], 4000, "release_notes", multiline=True)
    check(publication["countries"] == [], "Expected all available countries")


def check_skill(name, data, names):
    check(len(data) <= 1024**2, f"Oversized skill in {name}")
    content = data.decode("utf-8")
    parts = content.split("---\n", 2)
    check(len(parts) == 3 and not parts[0] and parts[2].strip(), f"Invalid skill header or body in {name}")
    front = yaml.safe_load(parts[1])
    check(isinstance(front, dict), f"Expected YAML frontmatter in {name}")
    text(front["name"], 64, f"{name} skill name")
    text(front["description"], 1024, f"{name} description")
    parent = PurePosixPath(name).parent
    check(front["name"] == parent.name, f"Skill name does not match {parent}")
    for target in re.findall(r"\]\(([^)]+)\)", content):
        if not target.startswith(("https://", "#")):
            check(str(parent / target.split("#")[0]) in names, f"Missing reference {target} in {name}")


def validate(archive):
    check(archive.stat().st_size <= 100_000_000, "Archive exceeds 100 MB")
    skills = sorted((root / "skills").glob("*/SKILL.md"))
    check(len(skills) == 3, "Expected all three PureJsImage skills")
    refs = sorted((root / "skills").glob("*/references/*.md"))
    check(len(refs) == 2, "Expected both reference guides")
    expected = {"plugin.json", "assets/icon.png", "LICENSE"}
    expected.update(p.relative_to(root).as_posix() for p in skills + refs)
    with ZipFile(archive) as z:
        names = set(z.namelist())
        check(len(z.infolist()) == len(names), "Duplicate ZIP entries")
        check(names == expected, f"Missing or unexpected ZIP entries: {sorted(names ^ expected)}")
        for entry in z.infolist():
            name = entry.filename
            path = root / name
            check(path.resolve() == path, f"Unexpected source symlink for {name}")
            check(stat.S_ISREG(entry.external_attr >> 16) and not entry.flag_bits & 1,
                  f"Expected a regular, unencrypted file for {name}")
            check(entry.file_size == path.stat().st_size and z.read(entry) == path.read_bytes(),
                  f"{name} differs from this checkout. Rebuild the archive.")
        check_listing(json.loads(z.read("plugin.json").decode("utf-8")))
        for skill in skills:
            name = skill.relative_to(root).as_posix()
            check_skill(name, z.read(name), names)
        data = z.read("assets/icon.png")
        check(len(data) <= 5 * 1024**2, "Icon exceeds 5 MiB")
        check(data == (root / ".claude-plugin/icon.png").read_bytes(), "Plugin icons differ")
        with Image.open(io.BytesIO(data)) as image:
            check(image.format == "PNG" and image.size == (512, 512), "Expected the 512 px PNG")
            image.load()


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("archive", type=Path)
    args = parser.parse_args()
    try:
        validate(args.archive)
    except (BadZipFile, OSError, ValueError, KeyError, TypeError, yaml.YAMLError, RuntimeError) as error:
        raise SystemExit(f"{args.archive} failed validation: {error}") from None
    print(f"{args.archive} matches this checkout. Listing, icon, three skills and two references passed.")
