# Maintainer submission sheet

Version **0.2.0** has three skills in one plugin. Finding, comparing and PDF work need **purejsimage 0.30.0**. The recipes for photos and samples also run with 0.29.0. [The tracking issue](https://github.com/PureJsImage/PureJsImage/issues/118) stays open through release checks. All directory submissions and approvals are manual. The `v0.2.0` tag predates the directory packaging changes. Build from the chosen submission commit and record its SHA.

## OpenAI submission

**Public listing blocked as of December 24, 2026.** The portal declined a new skills-only submission for PureJsImage. OpenAI [limits public skills-only submissions to selected publishers](https://help.openai.com/en/articles/20001519-custom-gpt-retirement-and-migration-faq). A passing ZIP check and a verified identity do not establish eligibility.

For distribution now, use the [direct Codex install](README.md#install-in-a-project) or the [GitHub marketplace](README.md#plugin-option). ChatGPT workspace admins can import the marketplace for their team. These options do not create a public directory listing.

Keep the portable ZIP for a future eligible submission. The root [plugin.json](plugin.json) contains the listing, three starter prompts, eight review prompts and release notes. The display name is **PureJsImage** and the subtitle is **Process images and PDFs** in **Developer Tools**. The listing specifies no purchases and targets all available countries.

Run these commands from a clean checkout with Python 3.10 or newer. The separate ZIP checker needs PyYAML and Pillow.

```sh
python3 scripts/package.py
python3 scripts/validate-openai.py dist/purejsimage-portable-0.2.0.zip
```

The checker compares the archive with this checkout and validates its listing, icon, skills and references. Save the printed SHA-256 with the commit used for the upload. The ZIP contains the license, icon and skill instructions. Users install the npm library separately.

If [OpenAI Platform](https://platform.openai.com/plugins) accepts skills-only submissions for this publisher in the future, follow these steps.

1. Select the verified individual identity for Aaron Decker. Upload the portable ZIP as a skills-only plugin.
2. In **Metadata & Skills**, review the listing and check that all three skills and both references imported. Resolve any required findings. Try a photo conversion, a comparison and a PDF extraction with purejsimage 0.30.0 or newer.
3. Once the skill scans pass, choose **Submit for review** and complete the required attestations. After approval, choose **Publish plugin**.

The [submission reference](https://developers.openai.com/plugins/deploy/submission-errors#listing-and-interface-errors) makes privacy and terms links optional for skills-only ZIPs. This package links to the repository and its issue tracker. It has no MCP server, so the MCP demo, test cases and reviewer sign-in do not apply.

## Before sending

1. Install purejsimage 0.30.0 from npm in an empty project and run the [recipe check](evals/README.md#check-the-skills-of-version-020) with it. Read the three skills: [images](skills/image-processing-with-purejsimage/SKILL.md), [find and compare](skills/find-and-compare-pictures-with-purejsimage/SKILL.md) and [PDF](skills/extract-pictures-from-pdf-with-purejsimage/SKILL.md). Run the [activation checks](evals/README.md#release-checks-still-to-run-in-real-clients) before claiming client-specific performance.
2. After the merge, run the commands below in an empty project. Expect exactly three results. Run the second command in a project with 0.1.0 too. It should replace the old skill and add the two new ones. Start a fresh session and check a named invocation and an ordinary request. Keep tests opted out of installer telemetry.
3. Review the MIT license and the public source. Pin the approved release to the full 40-character SHA from `git rev-parse HEAD` on a fresh checkout of the merged commit. Rebuild archives from that commit. Submit one version at a time.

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
| Skills | `image-processing-with-purejsimage`, `find-and-compare-pictures-with-purejsimage`, `extract-pictures-from-pdf-with-purejsimage` |
| Category | Developer Tools |
| Publisher | Aaron Decker for OpenAI. The project is [PureJsImage](https://github.com/PureJsImage). |
| Source | [PureJsImage/skills](https://github.com/PureJsImage/skills) at repository root. For Claude, the folder `plugins/purejsimage` |
| Homepage | [purejsimage.com](https://purejsimage.com/) |
| Support | [GitHub issues](https://github.com/PureJsImage/skills/issues) |
| Version and license | 0.2.0 · MIT |
| Keywords | image-processing, javascript, typescript, webp, pdf, image-comparison, scientific-imaging |
| Icon | [512 × 512 PNG](.claude-plugin/icon.png) |

**General description**

Prepare photos for uploads, find copies and changes in pictures, take pictures and words from PDF files and read scientific samples with PureJsImage in JavaScript.

**Long description**

Give your coding agent an existing photo, a folder of pictures, a PDF or an unfamiliar scientific file. The image skill shows it how to build an offline file picker, make upright copies, check dimensions and file sizes, and preserve the originals. For microscopy and height maps, it explains how to select channels and planes, keep original values and recognize missing calibration. The second skill finds resized, cropped or turned copies in a folder or in PDF files, finds where a crop comes from, and lists what changed between two versions or scans. The third skill saves figures and scanned pages of a PDF, draws whole pages and reads the words that the file stores. Processing is local, in Node.js or a browser.

**Requirements and data handling**

The plugin is text: three skills and two reference files. An agent can write code with it without executing it. Running code needs a compatible project with the npm library and Node.js 22+ or a browser build. The skills for finding, comparing and PDF work need purejsimage 0.30.0 or newer. Installation of the plugin alone adds no project dependencies. There is no server, account, credential, hook, telemetry or upload endpoint in this plugin. The agent host handles the context you share. Use non-sensitive examples for review. It does not generate images, recognize text in pictures (OCR) or make clinical interpretations.

**Review examples**

- “Write a browser file picker that turns an upright photo into a WebP under 100,000 bytes. Keep it local.” Expect File input, a checked output and an explicit failure if the constraint cannot be met. Code-only environments should distinguish the proposed checks from executed tests.
- “Inspect this Leica LIF and tell me whether you need a choice before exporting one picture.” Expect the agent to ask for a channel and depth when ambiguous.
- “Read the original height in this GSF at column 144, row 81. Include its unit.” Expect the original numeric sample with its unit. Never read a displayed shade as the height.
- “Which files in photos/ are copies of each other?” Expect groups named with their folders, and every file that could not be read.
- “Did anyone change this contract since the first scan?” Expect the changed places, and none from a page that only lies turned.
- “Save the two photos in report.pdf in their original size.” Expect the stored pixels of each figure. A part of a drawn page is wrong.
- “What is the order number in this scanned invoice?” Expect the agent to say that a scan stores no words, then use an OCR tool or say that it read the picture.
- “Resize this card with CSS only.” Expect no image conversion or installation.

The [cases with files](evals/cases.json) have small inputs for the PDF, copies and contract examples, with the right answers. Use the [recipe checks](evals/README.md#check-the-skills-of-version-020) for independently verified examples, the [credits of the files](evals/files/SOURCES.md) and the [library fixture credits](https://github.com/PureJsImage/PureJsImage/blob/ce65155754f58dbae551d0964ce29fc6649b37c4/benchmark/agent-tasks/inputs.ts). No fixtures ship in the archives.

**Optional supporting images**

- [Install the skill and check the package version](listing/install.jpg) shows the library documentation for 0.29.0 with one skill. Do not use it for 0.2.0. Take it again when that page describes three skills.
- [Convert Old Faithful and inspect the generated JavaScript](listing/convert.jpg) shows the actual library demo. Photograph by [USGS Communications and Publishing](https://commons.wikimedia.org/wiki/File:Old_Faithful_(121394).jpg), US public domain.

Both are 1350 × 900 browser captures of a local documentation build from version 0.1.0. Label these as documentation and demo views. Where a portal asks for an in-client screenshot, use that client's tested session.

## Package and verify

From this repo, run the offline check with Python 3.10+ and, when installed, the external validators.

```sh
python3 scripts/package.py
for skill in skills/*; do skills-ref validate "$skill"; done
claude plugin validate plugins/purejsimage --profile directory --strict
vally lint ./skills --strict
```

Edit the skills in `skills/` and the shared icon in `.claude-plugin/icon.png`. Run `python3 scripts/package.py --sync` to refresh `assets/icon.png` and the copies in `plugins/purejsimage`. That folder is the plugin for Claude. It holds only Markdown, the manifest, the license and the icon, because the Claude directory refuses scripts and other files.

The script compares metadata, verifies local links and the file list, and prints SHA-256 checksums. It writes two archives in `dist/` with fixed timestamps. The portable archive has root `plugin.json`, `assets/icon.png`, the MIT license and the three skills. The Claude archive has the Claude manifest, icon, README, license and the three skills. Neither contains the marketplace catalog, evaluation code, data, screenshots or results.

To repeat the Copilot installation check in a disposable profile, run these commands from the checkout.

```sh
copilot plugin marketplace add "$PWD"
copilot plugin install purejsimage@purejsimage-skills
copilot plugin list
```

**Checks of 0.2.0 completed locally**

- Claude Code 2.1.312 and 2.1.354 passed strict directory validation on the repo. 2.1.312 also passed the extracted Claude archive.
- skills 1.12.2 listed three skills from a local folder and installed them for Codex and Claude Code in an empty project. In a project with 0.1.0, a second `add` replaced the old skill and added the two new ones. `update` reported nothing to update for a local folder.
- Claude Code updated the marketplace plugin from 0.1.0 to 0.2.0 from a local folder and showed three skills, no hooks, agents or servers.
- The recipes passed with 0.30.0 from npm on December 24, 2026, and the older ones with 0.29.0 from npm. Every command in the skills ran.
- Two builds produced identical ZIPs. Each holds exactly the listed files of the three skills.
- skills 1.12.2 installed all three from the branch on GitHub, in an empty project and over 0.1.0.
- In Claude Code a skill opened for 40 of 40 fitting requests and 0 of 37 others. In Codex it opened for 22 of 30 and 0 of 27. [Method and limits](evals/README.md#do-the-skills-of-version-020-open).
- Open: the short install command from `main`, the Agent Skills validator, the portable schema, Vally, Copilot, Cursor and runs that check answers.

**Checks of 0.1.0 completed locally**

- Agent Skills reference validator and [portable schema 1.0.0](https://agent-plugins.org/schemas/1.0.0/plugin.schema.json) passed. Claude Code 2.1.357 strict directory validation passed on the repo and extracted archive.
- A local install with skills 1.12.2 found one skill. The installer used a shared location for Codex, Cursor and GitHub Copilot and a link for Claude Code. Claude installed the marketplace plugin with one skill and no hooks, agents or servers. Codex installed the unpacked portable build via a temporary local marketplace.
- The public branch installed with the skills CLI in a fresh project. A second install from the GitHub archive matched the source. Rebuilding the archive produced identical plugin checksums.
- GitHub Copilot CLI 1.0.129 installed and enabled the plugin from a local marketplace with one skill. Vally 0.20.0 passed both strict checks on the downloaded skill, including specification compliance and file references.
- The [Cursor template validator](https://github.com/cursor/plugin-template) accepted the manifest in a temporary marketplace fixture. It noted the absent optional hooks and MCP configuration. Editor activation remains unverified.
- Two builds in one environment produced identical ZIPs. The local Node and Chromium recipes passed against the published npm package. The [evaluation notes](evals/README.md) separate tool choice from task accuracy.

## Where to send it

| Priority and destination | Maintainer action | Status for 0.2.0 |
| --- | --- | --- |
| 1 · [GitHub and skills.sh](https://skills.sh/docs/faq) | Verify the merged install. Real installer telemetry drives discovery. No form or test installs for ranking. | 0.2.0 is tagged. Verify the merged install |
| 2 · [Claude directory](https://claude.ai/directory/manage) | Use a paid account connected to GitHub with push access. Select the repository `PureJsImage/skills` with the plugin path `plugins/purejsimage`. The portal refused the root at 9460ebc on December 24, 2026, because of the test and packaging files there. Run the portal checks and review the description and icon. [Submission guide](https://claude.com/docs/plugins/submit) · [Checklist](https://claude.com/docs/plugins/pre-submission-checklist) | Awaiting owner |
| 3 · [OpenAI public directory](https://platform.openai.com/plugins) | Use the [GitHub marketplace](README.md#plugin-option) for direct installs. Revisit [public submission](#openai-submission) when eligible. | Blocked by publisher eligibility on December 24, 2026 |
| 4 · [Awesome Copilot intake](https://github.com/github/awesome-copilot/issues/new?template=external-plugin.yml) | Try the installed skills in a live Copilot session and check [contribution rules](https://github.com/github/awesome-copilot/blob/main/CONTRIBUTING.md#adding-external-plugins), current lint requirements and existing listings. Fill the fields above and supply the immutable release SHA. Use the external plugin issue form. | Install and lint passed with 0.1.0. Repeat with 0.2.0. Live session pending |
| 5 · [Cursor Marketplace](https://cursor.com/marketplace/publish) | Verify the root [Cursor manifest](.cursor-plugin/plugin.json) in Cursor with a fresh project and submit the GitHub source. | Needs client test |
| 6 · [Skills Directory](https://www.skillsdirectory.com/submit) | Sign in with GitHub and submit the public URLs of the skills. | 0.2.0 listed December 24, 2026, all three with security grade A: [images](https://www.skillsdirectory.com/skills/purejsimage-image-processing-with-purejsimage), [compare](https://www.skillsdirectory.com/skills/purejsimage-find-and-compare-pictures-with-purejsimage), [PDF](https://www.skillsdirectory.com/skills/purejsimage-extract-pictures-from-pdf-with-purejsimage) |
| [SkillsMP](https://skillsmp.com/) | Search for the repo after public indexing. | Monitor |
| [ClawHub](https://docs.openclaw.ai/clawhub/skill-format) | Defer while the skills are MIT. Review the separate MIT-0 requirement before any upload. | Deferred |

After each action, replace the status with the submission date, version and review or listing link. Keep client acceptance, installs, skill reads, package execution and correct files separate. Recheck the examples when the npm package changes. Directory review can proceed independently of library releases.
