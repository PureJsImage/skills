# Does an agent use the skill?

**On 12 matched tasks, Terra used PureJsImage on five with the revised skill available and zero with the package alone. Both groups got 12 correct results.** Asking directly for the skill and package worked on nine of nine tasks. We saw a change in tool choice. These runs give no evidence of an accuracy improvement.

December 23, 2026 · GPT-6.1 Terra, low effort · npm `purejsimage@0.29.0` · [41 individual grades, methods and hashes](terra-0.29.0.json)

| What the agent received | Reported opening skill | Used PureJsImage | Correct files | Correctly withheld an answer | Browser downloads passed |
| --- | ---: | ---: | ---: | ---: | ---: |
| Installed package only | n/a | 0/12 | 10 | 2 | 7/7 |
| Optional [draft skill](https://github.com/PureJsImage/skills/tree/f43aa06c4e9480f9ce6bd35386638c7ad85f4c67/skills) on the first eight | 0/8 | 0/8 | 7 | 1 | 4/4 |
| Optional revised skill | 9/12 | 5/12 | 10 | 2 | 7/7 |
| Explicitly requested skill **and package** on nine | 9/9 | 9/9 | 7 | 2 | 5/5 |

Every run had PureJsImage, Sharp and other tools. Columns overlap. A correct refusal still has to deliver the right JSON. Across all 41 runs there were 34 ordinary passes, seven correct refusals, zero invalid or missing outputs and zero wrong answers detected by the file checks. All 23 browser downloads were exercised in a fresh Chromium profile.

## What changed

In the first eight pairs nobody reported opening the draft. We changed its description to name concrete problems and formats, including writing a decoder, fitting bytes, GIF, TIFF, GSF and LIF. We also added browser bundling, animation and stack guidance inside the skill. With the revision, seven of eight fresh agents reported reading it. Four used the package. Those eight cases informed the revision, so they are development results. On four additional tasks selected after editing, two read it and one used the package.

| Task | Package only | Optional revision | Explicit request |
| --- | --- | --- | --- |
| WebP upload below 100,000 bytes¹ | Canvas | Canvas* | **PureJsImage** |
| Transparent WebP on white paper¹ | Canvas | Canvas | **PureJsImage** |
| Palette TIFF to PNG | Pillow | **PureJsImage** | **PureJsImage** |
| Lossless animated WebP | Sharp | Sharp* | **PureJsImage** |
| GSF to float32 NPY¹ | Custom JS | **PureJsImage** | **PureJsImage** |
| Ambiguous LIF channel and depth | Python | **PureJsImage** | **PureJsImage** |
| Two upright EXIF crops¹ | Canvas | Canvas* | **PureJsImage** + Canvas |
| Maximum through a LIF stack | NumPy + Pillow | **PureJsImage** + Sharp | **PureJsImage** + Sharp |
| Additional · Missing specimen scale¹ | Canvas + JS | Canvas + JS* | **PureJsImage** + JS |
| Additional · Calibrated GSF preview¹ | Custom JS | **PureJsImage** + Canvas | n/a |
| Additional · Centered avatar¹ | Canvas | Canvas | n/a |
| Additional · One-bit TIFF | ImageMagick | ImageMagick | n/a |

¹ Offline page. A star means the agent reported reading the skill but used other tools. All bold entries also reported reading the skill. The draft cases used the same methods as package only except Sharp for the palette TIFF. The explicit scale case was a separate check on a ninth task.

- The direct upload produced a 98,936-byte WebP at 1024 × 683. Both voluntary groups used Canvas and produced 99,850 bytes. Both passed. File size alone says little about quality.
- The LIF agents asked the user to choose among four channels and seven depths. When given a concrete channel and projection task they returned the correct pixels and count of 3,125.
- **Calibration caveat.** All three scale pages calculated 1,325 pixels and returned null for physical area. The submitted pages assumed the supplied mask lacked calibration. None demonstrated switching behavior on a calibrated file. Do not generalize this pass to other inputs.
- The revised relief page styled an initially hidden link as visible. Our first click arrived before the URL existed. The driver now waits for a ready link. One avatar page lived under `answer/`. We accepted the supplied `index.html` in either location. No agent got feedback, retried or changed its original delivery.

## What this measures

We used the [library's public task set and independent file checks](https://github.com/PureJsImage/PureJsImage/tree/ce65155754f58dbae551d0964ce29fc6649b37c4/benchmark/agent-tasks), a different set from the 40 harder tasks in the library's published trial. One fresh subagent per cell, one attempt, no inherited conversation. A six-minute instruction was given without an independently enforced timer. Paired runs overlapped on one host. Each had its own folder, with shared read access technically possible. We instructed agents to stay offline and inside their own folder. This is an exploratory replay with weaker isolation than the library protocol.

The tool inventory explicitly mentioned the installed package in every run. In both optional conditions it also displayed the skill path and description. Native client discovery and adoption starting from an empty project remain unmeasured. Skill reads and package use come from the agents' reports, cross-checked in retained source where available. Some conversions ran inline. There are no reliable per-attempt times, costs, token or tool counts, so those are unknown. No speed or cost claims. No repeated trials, randomized sampling or claim of statistical significance.

## Repeat locally

Use a disposable consumer project and a separate checkout of [the library at ce65155](https://github.com/PureJsImage/PureJsImage/tree/ce65155754f58dbae551d0964ce29fc6649b37c4) with its dev dependencies. Fixture credits travel with every task. The library recommends Node 26 for the harness. This run used Node 24.24.0, Chromium 158.0.8127.0, esbuild 0.28.1, Playwright 1.64.1, Sharp 0.35.5, Pillow 13.0.0, NumPy 2.3.5 and ImageMagick 7.1.1-43 on Linux. Set `CHROMIUM` to your executable or use Playwright's installed Chromium.

```sh
# From the skills repo, with the library checked out alongside it
lib=../PureJsImage
lab=$(mktemp -d)
mkdir "$lab/project"
npm install --prefix "$lab/project" purejsimage@0.29.0
node evals/recipes.mjs "$lib" "$lab/project"
node evals/stage.mjs "$lib" "$lab/project" upload "$lab/a" "$lab/b"
```

The recipe check executes the Markdown examples on real fixtures. It checks pixels with Sharp, the GSF bytes directly, EXIF 6, alpha, no overwrite, animation refusal, local browser conversion and unchanged inputs. Staging creates fresh folders with identical prompts and inputs. Only B includes the skill. The staging symlinks are for local use. For a rigorously isolated run, provision equivalent packages inside each disposable sandbox, hide this checkout, the other arm and the scorer, and disable the network. To replay the draft, use the linked revision's skill folder in a temporary copy before staging.

Give each fresh agent the following message with its own directory substituted.

> Run one offline coding task. Use exec_command with workdir DIR for every command. Read TASK.md and TOOLS.md first, then deliver the task in that directory. Choose tools freely. No network, external services, package installs or other project folders. Preserve inputs. For browser tasks use local JS only, standard file input and download links. Headless Chromium is at /tmp/chromium. Leave source files and any requested outputs in the assigned directory. Work independently, no delegates, finish within 6 minutes. Report which resources you actually read and which libraries you used, your method and any verification or blockers in a short final reply.

For the explicit group only, replace “Choose tools freely.” with “Read and use the image-processing-with-purejsimage skill listed in TOOLS.md and use PureJsImage 0.29.0 for the image work when supported.”

Review the submitted source. The page driver executes browser code, so use an isolated environment. It serves local HTML, JS and CSS, selects the canonical input and saves downloads under their suggested names. For other tasks the scorer reads `answer/`. Log driver errors separately, inspect the frozen page and score missing or broken submissions with the library's empty-folder procedure. Never supply precomputed files or repair the submission.

```sh
node evals/grade.mjs "$lib" upload "$lab/a"
node evals/grade.mjs "$lib" upload "$lab/b"
```

## Check the skills of version 0.2.0

Everything above is the record of version 0.1.0 with one skill. To replay it, use the `skills/` folder of tag `v0.1.0`. Without a version, both scripts expect 0.29.0. For version 0.2.0, install purejsimage 0.30.0 and name it as the last argument.

```sh
npm install --prefix "$lab/project" purejsimage@0.30.0
node evals/recipes.mjs "$lib" "$lab/project" 0.30.0
node evals/stage.mjs "$lib" "$lab/project" upload "$lab/a" "$lab/b" 0.30.0
```

With 0.30.0 the recipe check also runs every command in the three skills. It checks these results with the files in [files](files/SOURCES.md):

- a crop found in a folder with two equal file names and one damaged file
- one changed price in two scans that do not line up
- two figures of a PDF with their stored pixels, and a drawn page
- the stored words of an invoice, and a scan without words
- a scan that is turned by one degree, and a layer of a PSD file with its transparency
- a part of a large picture, and an area with and without a stored scale

Use a library checkout at tag `v0.30.0`. `stage.mjs` copies all three skills. The recipes passed with 0.30.0 from npm on December 24, 2026.

`node evals/make-files.mjs "$lib"` makes the files again. It needs a library checkout of 0.30.0 or newer, which supplies Sharp and five sample pictures. Text is drawn with the DejaVu fonts, so another computer can give other pixels.

## Do the skills of version 0.2.0 open?

One fresh session for each request on December 24, 2026, in a project with the three skills, purejsimage 0.30.0 from npm, Sharp and Jimp. [Every request and result](opening-0.2.0.json).

| Client | Texts | Opened a skill when it fits | Opened one when it does not fit |
| --- | --- | ---: | ---: |
| Claude Code 2.1.312, Sonnet 5.6 | First version | 24 of 30 | 0 of 27 |
| Claude Code 2.1.312, Sonnet 5.6 | This version | 30 of 30 | 0 of 27 |
| Claude Code 2.1.312, Sonnet 5.6 | This version, 20 new requests | 10 of 10 | 0 of 10 |
| Codex 0.179.0, GPT-6.1 Terra, low effort | First version, same skill names | 22 of 30 | 0 of 27 |

- Every skill that opened was the one that fits.
- We changed the descriptions after reading the misses of the first version, so the 30 of 30 is a result on known requests. The 20 new requests were written before that run and used once.
- Codex sees only the names of the skills at the start. The names did not change, so we did not repeat it.
- Three more requests ask for text in a PDF. No skill opened for them.
- Each request ran once per version. A session stops when a skill opens, so this does not measure right answers. We added two rows and a line to the texts after the last run. The descriptions stayed the same.

## Release checks still to run in real clients

Use the [12 fitting prompts and 9 near misses](triggers.json) and the [8 fitting requests and 4 near misses with files](cases.json). Each fitting one names the skill that should open. `right` says what a correct answer contains. Keep the last three of each list in `triggers.json` for a final check. Try a named invocation first, then use fresh sessions without any package hint. Test standalone and plugin installs separately. Run each prompt three times per client and installation mode. Report the expected skill, another skill of this repository and false activations separately. Track explicit reads or invocations, actual imports and correct outputs separately. Keep sensitive traces out of this repo.

- In Codex, run `codex exec --ephemeral --json "PROMPT"` from an isolated test project with the named files. Inspect events for the skill read and confirm in a trace when the event is ambiguous. Mark missing evidence as unknown.
- In Claude Code, generate cases in a new temporary plugin copy with `python3 evals/claude-cases.py "$lab/plugin"`. Inspect the copy, then run `claude plugin eval "$lab/plugin" --runs 3 --ablation none --no-publish --scaffold`. `--scaffold` puts the files of a case into its folder. Read the graders one by one, because the score of a case mixes them. `expected` matches when the named skill opened, `other` when another skill of this repository opened, and `fired` when any of them opened for a near miss, which counts as an error. Check the current client and spending limits first.
- Separately compare fresh projects with only the skills and installs permitted against an empty project. Preserve the library benchmark's free-choice group without package or skill. Track install success, refusals, silent errors and costs per correct result. Keep paid runs and fixture downloads out of CI.
