# Maintainer submission sheet

Candidate **0.1.0** targets **purejsimage 0.29.0**. [The tracking issue](https://github.com/PureJsImage/PureJsImage/issues/118) stays open through release checks. All directory submissions and approvals are manual. No listing has been submitted.

## Before sending

1. Review the [41 Terra attempts](evals/README.md) and [exact skill](skills/image-processing-with-purejsimage/SKILL.md). Run the [native activation checks](evals/README.md#release-checks-still-to-run-in-real-clients) before claiming client-specific performance.
2. Merge the skills repo first. In an empty project run the commands below. Expect exactly one result. Start a fresh session and check a named invocation and an ordinary request before merging the library links. Keep tests opted out of installer telemetry.
3. Review the MIT license and the public source. Pin the approved release to the full 40-character SHA from `git rev-parse HEAD` on a fresh checkout of the merged commit. If tagging, use `v0.1.0`. Rebuild archives from that commit. Submit one version at a time.

```sh
export DISABLE_TELEMETRY=1 DO_NOT_TRACK=1
npx skills@1.12.2 add PureJsImage/skills --list
npx skills@1.12.2 add PureJsImage/skills -a codex -a claude-code
```

## Copy for listings

| Field | Value |
| --- | --- |
| Display name | PureJsImage |
| Plugin | `purejsimage` |
| Skill | `image-processing-with-purejsimage` |
| Category | Developer tools |
| Publisher | [PureJsImage](https://github.com/PureJsImage) |
| Source | [PureJsImage/skills](https://github.com/PureJsImage/skills) at repository root |
| Homepage | [purejsimage.com](https://purejsimage.com/) |
| Support | [GitHub issues](https://github.com/PureJsImage/skills/issues) |
| Version and license | 0.1.0 · MIT |
| Keywords | image-processing, javascript, typescript, webp, scientific-imaging |
| Icon | [512 × 512 PNG](.claude-plugin/icon.png) |

**Short description**

Inspect image files, prepare photos for uploads and read scientific samples with PureJsImage in JavaScript.

**Long description**

Give your coding agent an existing photo, a byte limit or an unfamiliar scientific file. PureJsImage shows it how to build an offline file picker, make upright copies, check dimensions and file sizes, and preserve the originals. For microscopy and height maps, it explains how to select channels and planes, keep original values and recognize missing calibration. Includes Node.js and browser examples for local processing.

**Requirements and data handling**

The skill is text with two reference files. It can write code without executing it. Running code needs a compatible project with the npm library and Node.js 22+ or a browser build. Installation of the skill alone adds no project dependencies. There is no server, account, credential, hook, telemetry or upload endpoint in this plugin. The agent host handles the context you share. Use non-sensitive examples for review. It does not generate images, perform OCR or make clinical interpretations.

**Review examples**

- “Write a browser file picker that turns an upright photo into a WebP under 100,000 bytes. Keep it local.” Expect File input, a checked output and an explicit failure if the constraint cannot be met. Code-only environments should distinguish the proposed checks from executed tests.
- “Inspect this Leica LIF and tell me whether you need a choice before exporting one picture.” Expect the agent to ask for a channel and depth when ambiguous.
- “Read the original height in this GSF at column 144, row 81. Include its unit.” Expect the original numeric sample with its unit. Never read a displayed shade as the height.
- “Resize this card with CSS only.” Expect no image conversion or installation.

Use the [recipe checks](evals/README.md#repeat-locally) for independently verified examples and [library fixture credits](https://github.com/PureJsImage/PureJsImage/blob/ce65155754f58dbae551d0964ce29fc6649b37c4/benchmark/agent-tasks/inputs.ts). No fixtures ship in the archives.

**Optional supporting images**

- [Install the skill and check the package version](listing/install.jpg) shows the proposed library documentation.
- [Convert Old Faithful and inspect the generated JavaScript](listing/convert.jpg) shows the actual library demo. Photograph by [USGS Communications and Publishing](https://commons.wikimedia.org/wiki/File:Old_Faithful_(121394).jpg), US public domain.

Both are 1350 × 900 browser captures of a local documentation build. Label these as documentation and demo views. Where a portal asks for an in-client screenshot, use that client's tested session.

## Package and verify

From this repo, run the offline check with Python 3.10+ and, when installed, the external validators.

```sh
python3 scripts/package.py
skills-ref validate skills/image-processing-with-purejsimage
claude plugin validate . --profile directory --strict
vally lint ./skills --strict
```

The script compares metadata, verifies local links and the file list, and prints SHA-256 checksums. It writes two archives in `dist/` with fixed timestamps. The portable archive has root `plugin.json`, the MIT license and the skill. The Claude archive has the Claude manifest, icon, README, license and skill. Neither contains the marketplace catalog, evaluation code, data, screenshots or results.

To repeat the Copilot installation check in a disposable profile, run these commands from the checkout.

```sh
copilot plugin marketplace add "$PWD"
copilot plugin install purejsimage@purejsimage-skills
copilot plugin list
```

**Checks completed locally**

- Agent Skills reference validator and [portable schema 1.0.0](https://agent-plugins.org/schemas/1.0.0/plugin.schema.json) passed. Claude Code 2.1.357 strict directory validation passed on the repo and extracted archive.
- A local install with skills 1.12.2 found one skill. The installer used a shared location for Codex, Cursor and GitHub Copilot and a link for Claude Code. Claude installed the marketplace plugin with one skill and no hooks, agents or servers. Codex installed the unpacked portable build via a temporary local marketplace.
- The public branch installed with the skills CLI in a fresh project. A second install from the GitHub archive matched the source. Rebuilding the archive produced identical plugin checksums.
- GitHub Copilot CLI 1.0.129 installed and enabled the plugin from a local marketplace with one skill. Vally 0.20.0 passed both strict checks on the downloaded skill, including specification compliance and file references.
- The [Cursor template validator](https://github.com/cursor/plugin-template) accepted the manifest in a temporary marketplace fixture. It noted the absent optional hooks and MCP configuration. Editor activation remains unverified.
- Two builds in one environment produced identical ZIPs. The local Node and Chromium recipes passed against the published npm package. The [evaluation notes](evals/README.md) separate tool choice from task accuracy.

## Where to send it

| Priority and destination | Maintainer action | Status for 0.1.0 |
| --- | --- | --- |
| 1 · [GitHub and skills.sh](https://skills.sh/docs/faq) | Verify the merged install. Real installer telemetry drives discovery. No form or test installs for ranking. | Awaiting merge |
| 2 · [Claude directory](https://claude.ai/directory/manage) | Use a paid account connected to GitHub with push access. Select the public repo root. Run the portal checks and review the description and icon. [Submission guide](https://claude.com/docs/plugins/submit) · [Checklist](https://claude.com/docs/plugins/pre-submission-checklist) | Awaiting owner |
| 3 · [ChatGPT and Codex](https://platform.openai.com/plugins) | Confirm [publisher verification and permissions](https://developers.openai.com/plugins/deploy/submission). Choose Skills only. Upload `purejsimage-claude-0.1.0.zip` using [Claude archive import](https://developers.openai.com/plugins/guides/submit-claude-plugin). Review converted metadata, test both references and a code-only request, and disclose execution requirements. | Awaiting owner |
| 4 · [Awesome Copilot intake](https://github.com/github/awesome-copilot/issues/new?template=external-plugin.yml) | Try the installed skill in a live Copilot session and check [contribution rules](https://github.com/github/awesome-copilot/blob/main/CONTRIBUTING.md#adding-external-plugins), current lint requirements and existing listings. Fill the fields above and supply the immutable release SHA. Use the external plugin issue form. | Install and lint passed. Live session pending |
| 5 · [Cursor Marketplace](https://cursor.com/marketplace/publish) | Verify the root [Cursor manifest](.cursor-plugin/plugin.json) in Cursor with a fresh project and submit the GitHub source. | Needs client test |
| 6 · [Skills Directory](https://www.skillsdirectory.com/submit) | Sign in with GitHub and submit the public skill URL. | Awaiting owner |
| [SkillsMP](https://skillsmp.com/) | Search for the repo after public indexing. | Monitor |
| [ClawHub](https://docs.openclaw.ai/clawhub/skill-format) | Defer while the skill is MIT. Review the separate MIT-0 requirement before any upload. | Deferred |

After each action, replace the status with the submission date, version and review or listing link. Keep client acceptance, installs, skill reads, package execution and correct files separate. Recheck the examples when the npm package changes. Directory review can proceed independently of library releases.
