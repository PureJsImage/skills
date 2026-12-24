---
name: extract-pictures-from-pdf-with-purejsimage
description: Save figures and scanned pages of a PDF as image files, draw whole pages, and read the words that a PDF stores, with their places. A scan without stored words needs an OCR tool.
---

# Pages, words and pictures of a PDF

Run `npm ls purejsimage`. The commands below need 0.30.0. Pick by what the user wants:

| Wanted | Command |
| --- | --- |
| A figure or photo from a page | `npx purejsimage inspect FILE.pdf` lists them. `npx purejsimage convert FILE.pdf figure.png --dataset 0` saves the first one with its own pixels and transparency. |
| A scanned page as a picture | `npx purejsimage convert FILE.pdf scan.png --page 3` |
| How a page looks, with its text and drawings | `npx purejsimage view FILE.pdf --page 3`, then look at the picture it names. Add `--width 1600` to `convert` for a larger file. |
| Words, such as an order number | `npx purejsimage text FILE.pdf --page 3 --json` lists each word with its box. The boxes count in the `width` and `height` of that answer. |

`text` reads stored words only. If it returns no lines, the page is a scan or its letters are drawings. Say so, and use an OCR tool that the project has. If you read the words from the picture yourself, say that too.

Read the notes of each answer before you quote a number. They name replaced fonts and skipped parts. `node_modules/purejsimage/docs/convert.md` has the options for saving.
