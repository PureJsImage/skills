"""Prepare local Claude plugin eval cases. No client or model is invoked."""
from pathlib import Path
import json
import shutil
import sys

if len(sys.argv) != 2:
    raise SystemExit("usage: python3 evals/claude-cases.py NEW_TEMP_DIR")
root = Path(__file__).resolve().parents[1]
out = Path(sys.argv[1])
ours = sorted(path.name for path in (root / "skills").iterdir())
out.mkdir()
shutil.copytree(root / "skills", out / "skills")
shutil.copytree(root / ".claude-plugin", out / ".claude-plugin", ignore=shutil.ignore_patterns("marketplace.json"))


def grader(names):
    return f"""---
type: tool_used
tool: Skill
input_match: '"skill"\\s*:\\s*"(?:[\\w-]+:)?(?:{"|".join(names)})"'
---
"""


# Each grader matches when the agent opened a skill: the expected one, another one of ours,
# or any one of ours for a request that does not fit.
for source in ("triggers", "cases"):
    for label, cases in json.loads((root / f"evals/{source}.json").read_text()).items():
        for i, case in enumerate(cases, 1):
            group = "files" if source == "cases" else "holdout" if i > len(cases) - 3 else "dev"
            directory = out / "evals" / f"{group}-{label}-{i:02d}"
            (directory / "graders").mkdir(parents=True)
            (directory / "prompt.md").write_text(
                "---\nallowed_tools: [Read, Glob, Grep, Skill]\n---\n" + case["prompt"] + "\n"
            )
            if label == "positive":
                expected = case["skill"]
                if expected not in ours:
                    raise SystemExit(f"Unknown skill {expected}")
                (directory / "graders/expected.md").write_text(grader([expected]))
                (directory / "graders/other.md").write_text(grader([name for name in ours if name != expected]))
            else:
                (directory / "graders/fired.md").write_text(grader(ours))
            if "files" not in case:
                continue
            for name in case["files"]:
                source_path, target = root / "evals/files" / name, directory / "files" / name
                target.parent.mkdir(parents=True, exist_ok=True)
                (shutil.copytree if source_path.is_dir() else shutil.copy)(source_path, target)
            (directory / "case.yaml").write_text(
                f'schema_version: "1.0"\nname: {directory.name}\ncontext:\n  scaffold_script: scaffold.sh\n'
            )
            (directory / "scaffold.sh").write_text('cp -R "$(dirname "$0")/files/." .\n')
