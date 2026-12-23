# PureJsImage for coding agents

Give your agent a photo, an upload limit or an unfamiliar scientific file. The [image processing skill](skills/image-processing-with-purejsimage/SKILL.md) shows it how to use [PureJsImage](https://purejsimage.com/), check the result and explain what changed. It works with existing images in Node.js and browser projects.

> Make an upright WebP copy of each photo in this folder. Keep each copy at or below 100,000 bytes and at most 1024 pixels wide. Keep the originals. Show me the dimensions and byte counts, and tell me if any photo failed.

## Install in a project

From your project root, choose your coding agent in the installer.

```sh
npx skills@1.12.2 add PureJsImage/skills
```

For both Codex and Claude Code, append `-a codex -a claude-code`. For every project on this computer, add `-g`. To install manually, copy the whole `skills/image-processing-with-purejsimage` folder into `.agents/skills/` for Codex or `.claude/skills/` for Claude Code. Keep its references alongside the instructions.

The skill is Markdown. To run the examples you also need Node.js 22 or newer and the library. For a new project, install the tested version.

```sh
npm install purejsimage@0.29.0
```

In an existing project, check `npm ls purejsimage` first. Keep the installed version and consult its guide. The examples were tested with 0.29.0. The skill follows the installed API for newer features.

## Try it

Start a fresh session. Ask the question above or name the standalone skill with `$image-processing-with-purejsimage` in Codex or `/image-processing-with-purejsimage` in Claude Code. Here are three examples.

- “Find out what this file is even though its extension is wrong. Tell me its upright dimensions.”
- “Write a browser file picker that prepares a small WebP locally. Show me a preview before uploading anything.”
- “Read the surface height at x 144, y 81 from this GSF file. Return its unit and export the surrounding 3 × 2 region without changing the samples.”

Try the [upload compressor](https://purejsimage.com/compress-image-before-upload/) or [inspector](https://purejsimage.com/tools/image-inspector/) with a sample first. The [photo recipes](skills/image-processing-with-purejsimage/references/photos.md) and [scientific example](skills/image-processing-with-purejsimage/references/samples.md) also work without an agent.

## Plugin option

Choose either the standalone skill or the plugin to avoid duplicate instructions. In Claude Code, add the GitHub marketplace and install the plugin.

```text
/plugin marketplace add PureJsImage/skills
/plugin install purejsimage@purejsimage-skills
```

The plugin command is `/purejsimage:image-processing-with-purejsimage`. These files also include portable and Cursor plugin manifests. See the [installation checks and submission guide](https://github.com/PureJsImage/skills/blob/main/SUBMISSIONS.md).

## Update or remove

For an installer-managed copy use `npx skills@1.12.2 check image-processing-with-purejsimage`, then `npx skills@1.12.2 update image-processing-with-purejsimage` or `npx skills@1.12.2 remove image-processing-with-purejsimage`. Use the same scope as the install. Replace or delete the folder for a manual install. Manage a plugin from its client's plugin menu. Removing the skill leaves application dependencies alone.

## Agent benchmark

With the skill available, GPT-6.1 Terra chose PureJsImage on 5 of 12 tasks, including a palette TIFF, two GSF exports and two Leica microscopy tasks. With the package alone it used PureJsImage on 0 of 12. **Both groups got all 12 right.** In nine separate runs that explicitly requested the skill and package, all nine passed. These are small, single-attempt trials with a visible tool list. [See each task, the 0.29.0 results and how to repeat the test](https://github.com/PureJsImage/skills/blob/main/evals/README.md).

## Data and license

The skill has no server, credentials, automatic hooks or analytics. The instructions use local processing. Your agent provider still handles the context you share with it. Check your provider's settings before using sensitive material. The [installer has separate telemetry settings](https://skills.sh/docs/cli).

[MIT](LICENSE) · [Report an issue](https://github.com/PureJsImage/skills/issues) · [Library documentation](https://purejsimage.com/docs/)
