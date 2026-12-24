# PureJsImage

Give Claude a photo, a folder of pictures, a PDF or an unfamiliar scientific file. These three skills show it how to use [PureJsImage](https://purejsimage.com/), a JavaScript library without native code, and how to check the result.

| Skill | Use it to | Needs purejsimage |
| --- | --- | --- |
| Image processing | Resize and convert photos, stay below an upload limit, inspect files and read scientific samples | 0.29.0 |
| Find and compare pictures | Find copies in a folder or in PDF files, find where a crop comes from, list what changed between two versions or scans | 0.30.0 |
| Pictures from PDF | Save figures and scans, draw whole pages, read the words that a PDF stores | 0.30.0 |

## Install in Claude Code

```text
/plugin install purejsimage --marketplace PureJsImage/skills
```

## Try it

- “Make an upright WebP copy of each photo in this folder, at most 1024 pixels wide and 100,000 bytes. Keep the originals.”
- “Which files in photos/ are copies of each other? Some are cropped or turned.”
- “Save the two photos in report.pdf in their original size.”

## What it needs and what it does

The plugin is text: three skills with two reference files. It has no server, hooks, scripts, credentials or analytics.

To run the examples, your project needs Node.js 22 or newer and the [purejsimage package from npm](https://www.npmjs.com/package/purejsimage). The plugin does not install it. The skills tell Claude to ask the installed version for its guide, and to run the library's command or write JavaScript that uses it. Your files are processed on your computer. Claude still sees what you share with it.

The library has no text recognition, so a scan without stored words needs an OCR tool. It does not generate images.

[Source and other ways to install](https://github.com/PureJsImage/skills) · [Report an issue](https://github.com/PureJsImage/skills/issues) · [Library documentation](https://purejsimage.com/docs/)
