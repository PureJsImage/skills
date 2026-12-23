"""Prepare local Claude plugin eval cases. No client or model is invoked."""
from pathlib import Path
import json
import shutil
import sys

if len(sys.argv) != 2:
    raise SystemExit("usage: python3 evals/claude-cases.py NEW_TEMP_DIR")
root = Path(__file__).resolve().parents[1]
out = Path(sys.argv[1])
cases = json.loads((root / "evals/triggers.json").read_text())
out.mkdir()
shutil.copytree(root / "skills", out / "skills")
shutil.copytree(root / ".claude-plugin", out / ".claude-plugin", ignore=shutil.ignore_patterns("marketplace.json"))
grader = r"""---
type: tool_used
tool: Skill
input_match: '"skill"\s*:\s*"(?:[\w-]+:)?image-processing-with-purejsimage"'
---
"""
for label, prompts in cases.items():
    for i, prompt in enumerate(prompts, 1):
        directory = out / "evals" / f"{'holdout' if i > 7 else 'dev'}-{label}-{i:02d}"
        (directory / "graders").mkdir(parents=True)
        (directory / "prompt.md").write_text(
            "---\nallowed_tools: [Read, Glob, Grep, Skill]\n---\n" + prompt + "\n"
        )
        (directory / "graders/fired.md").write_text(grader)
