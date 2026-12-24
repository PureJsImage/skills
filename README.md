<p align="center">
  <a href="https://purejsimage.com/">
    <picture>
      <source media="(prefers-reduced-motion: reduce) and (prefers-color-scheme: dark)" srcset="https://purejsimage.com/assets/brand/purejsimage-accent-for-dark-1024.png">
      <source media="(prefers-reduced-motion: reduce)" srcset="https://purejsimage.com/assets/brand/purejsimage-accent-for-light-1024.png">
      <source media="(prefers-color-scheme: dark)" srcset="https://purejsimage.com/assets/readme/purejsimage-accent-for-dark-1024.gif">
      <img src="https://purejsimage.com/assets/readme/purejsimage-accent-for-light-1024.gif" width="354" alt="PureJsImage">
    </picture>
  </a>
</p>

# PureJsImage for coding agents

Give your agent a photo, a folder of pictures, a PDF or an unfamiliar scientific file. These three skills show it how to use [PureJsImage](https://purejsimage.com/), check the result and explain what changed. They work with existing files in Node.js and browser projects.

| Skill | Use it to | Needs purejsimage | Skills Directory |
| --- | --- | --- | --- |
| [Image processing](skills/image-processing-with-purejsimage/SKILL.md) | Resize and convert photos, stay below an upload limit, inspect files and read scientific samples | 0.29.0 | [![Security grade of Image processing on Skills Directory](https://www.skillsdirectory.com/api/skills/purejsimage-image-processing-with-purejsimage/badge)](https://www.skillsdirectory.com/skills/purejsimage-image-processing-with-purejsimage) |
| [Find and compare pictures](skills/find-and-compare-pictures-with-purejsimage/SKILL.md) | Find copies in a folder or in PDF files, find where a crop comes from, list what changed between two versions or scans | 0.30.0 | [![Security grade of Find and compare pictures on Skills Directory](https://www.skillsdirectory.com/api/skills/purejsimage-find-and-compare-pictures-with-purejsimage/badge)](https://www.skillsdirectory.com/skills/purejsimage-find-and-compare-pictures-with-purejsimage) |
| [Pictures from PDF](skills/extract-pictures-from-pdf-with-purejsimage/SKILL.md) | Save figures and scans, draw whole pages, read the words that a PDF stores | 0.30.0 | [![Security grade of Pictures from PDF on Skills Directory](https://www.skillsdirectory.com/api/skills/purejsimage-extract-pictures-from-pdf-with-purejsimage/badge)](https://www.skillsdirectory.com/skills/purejsimage-extract-pictures-from-pdf-with-purejsimage) |

> Make an upright WebP copy of each photo in this folder. Keep each copy at or below 100,000 bytes and at most 1024 pixels wide. Keep the originals. Show me the dimensions and byte counts, and tell me if any photo failed.

## Install in a project

From your project root, choose the skills and your coding agent in the installer.

```sh
npx skills@1.12.2 add PureJsImage/skills
```

To install all three skills directly from GitHub for Codex in this project, run

```sh
npx skills@1.12.2 add PureJsImage/skills -a codex --skill '*' -y
```

To choose both Codex and Claude Code in the first command, append `-a codex -a claude-code`. For every project on this computer, add `-g`. To install manually, copy the folders in `skills/` into `.agents/skills/` for Codex or `.claude/skills/` for Claude Code. Keep the references of a skill in its folder.

The skills are Markdown. To run the examples you also need Node.js 22 or newer and the library.

```sh
npm install purejsimage
```

In an existing project, check `npm ls purejsimage` first. Version 0.2.1 of the skills needs purejsimage 0.30.0 for finding, comparing and PDF work. The recipes for photos and scientific samples also run with 0.29.0. The skills send the agent to the guide in the installed package, so it reads about the version that you have.

## Try it

Start a fresh session. Ask the question above or name a skill, for example `$image-processing-with-purejsimage` in Codex or `/image-processing-with-purejsimage` in Claude Code. Here are more examples.

- “Find out what this file is even though its extension is wrong. Tell me its upright dimensions.”
- “Write a browser file picker that prepares a small WebP locally. Show me a preview before uploading anything.”
- “Read the surface height at x 144, y 81 from this GSF file. Return its unit and export the surrounding 3 × 2 region without changing the samples.”
- “Which files in photos/ are copies of each other? Some are cropped or turned.”
- “Did anyone change this contract since the first scan? The scans do not line up.”
- “Save the two photos in report.pdf in their original size.”

PureJsImage reads the words that a PDF stores. It has no text recognition, so a scan without stored words needs an OCR tool.

Try the [upload compressor](https://purejsimage.com/compress-image-before-upload/) or [inspector](https://purejsimage.com/tools/image-inspector/) with a sample first. The [photo recipes](skills/image-processing-with-purejsimage/references/photos.md) and [scientific example](skills/image-processing-with-purejsimage/references/samples.md) also work without an agent.

## Plugin option

Choose either the standalone skills or the plugin to avoid duplicate instructions. The plugin holds all three skills. You can install it from the repository's marketplace without a public directory listing.

In the Codex CLI, add the marketplace and install the plugin.

```sh
codex plugin marketplace add PureJsImage/skills
codex plugin add purejsimage@purejsimage-skills
```

In Claude Code, use the following commands.

```text
/plugin marketplace add PureJsImage/skills
/plugin install purejsimage@purejsimage-skills
```

In Claude Code, a plugin command starts with the name of the plugin, for example `/purejsimage:image-processing-with-purejsimage`.

ChatGPT workspace admins can [import the marketplace from GitHub](https://help.openai.com/en/articles/20001504-importing-and-syncing-plugin-marketplaces-from-github). Use `https://github.com/PureJsImage/skills` as the source and leave Path blank. The catalog at the repository root points to the plugin folder.

The repository also includes portable and Cursor plugin manifests. See the [installation checks and submission guide](https://github.com/PureJsImage/skills/blob/main/SUBMISSIONS.md).

## Update or remove

If your project has version 0.1.0, run the `add` command again. It replaces the old skill and adds the two new ones.

`npx skills@1.12.2 list` shows what is installed. Remove a skill by its name, for example `npx skills@1.12.2 remove image-processing-with-purejsimage`. Use the same scope as the install. Replace or delete the folders for a manual install. Manage a plugin from its client's plugin menu. Removing the skills leaves application dependencies alone.

## Agent benchmark

With the skill available, GPT-6.1 Terra chose PureJsImage on 5 of 12 tasks, including a palette TIFF, two GSF exports and two Leica microscopy tasks. With the package alone it used PureJsImage on 0 of 12. **Both groups got all 12 right.** In nine separate runs that explicitly requested the skill and package, all nine passed. These are small, single-attempt trials with a visible tool list. [See each task, the 0.29.0 results and how to repeat the test](https://github.com/PureJsImage/skills/blob/main/evals/README.md).

## Data and license

The skills have no server, credentials, automatic hooks or analytics. The instructions use local processing. Your agent provider still handles the context you share with it. Check your provider's settings before using sensitive material. The [installer has separate telemetry settings](https://skills.sh/docs/cli).

[MIT](LICENSE) · [Report an issue](https://github.com/PureJsImage/skills/issues) · [Library documentation](https://purejsimage.com/docs/)
