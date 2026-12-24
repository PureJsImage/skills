---
name: find-and-compare-pictures-with-purejsimage
description: Find copies of a picture in a folder or PDF, find where a crop comes from, or list what changed between two versions or scans of a picture.
---

# Find and compare pictures

Run `npm ls purejsimage`. From 0.30.0 on, read `node_modules/purejsimage/docs/find-copies.md` for copies and `docs/locate.md` for a crop or for changes. Use those calls before you write a matcher or a pixel diff. Group a folder once and search again only for single crops, not file by file. Look at the contact sheet, and report `failed`, `truncated`, `unchecked` and `notes` with the answer. A file without a match can still have a copy.
