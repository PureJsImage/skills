# First public image skill

[PureJsImage issue 118](https://github.com/PureJsImage/PureJsImage/issues/118) tracks the release. The [submission sheet](SUBMISSIONS.md) has the commands and listing copy.

## Package

- [x] Start a standalone repository with the existing MIT license.
- [x] Build one portable skill for uploads, inspection and scientific samples.
- [x] Verify the examples against npm 0.29.0 with real inputs and check preserved originals.
- [x] Validate the skill, portable manifest, Claude plugin and Cursor metadata.
- [x] Test local installation, check the exposed skill count and build reproducible archives.
- [x] Check remote branch installation, rebuild from the GitHub archive and verify Copilot CLI installation and Vally lint.

## Evidence

- [x] Check real outputs with independent readers in Node and a browser.
- [x] Run the same tasks with and without the optional skill. Compare direct requests separately.
- [x] Publish per-task grades, observed limitations and unavailable metrics. Keep model calls out of CI.
- [x] Prepare 20 trigger cases and the local packaging check.
- [ ] Run fresh Codex and Claude Code sessions for standalone and packaged activation, including near misses. Record true and false activation rates, elapsed time and costs when available.
- [ ] Compare clean projects with installs allowed, separately from the preinstalled trial.
- [ ] Pair the uncalibrated mask with a calibrated input and check both in the same page.

## Hand off

- [x] Prepare listing copy, icon, screenshots, review steps and submission links.
- [x] Open the [library documentation PR](https://github.com/PureJsImage/PureJsImage/pull/120).
- [x] Verify the short GitHub install command from the default branch after merge.
- [ ] Verify in Copilot and Cursor. Record the version and immutable SHA for review.
- [ ] Maintainer reviews, tags and submits each chosen listing. Track approvals separately.

# Version 0.2.0: three skills

Finding, comparing and PDF work need purejsimage 0.30.0.

## Package

- [x] Add skills for finding and comparing pictures and for PDF files. One plugin holds all three.
- [x] Run every command and example in the skills with a local build of 0.30.0, and the older recipes with 0.29.0.
- [x] Name the exact files of the three skills in the packaging check.
- [x] Install all three from a local folder for Codex and Claude Code, and add them to a project that has 0.1.0.
- [x] Run the recipes with 0.30.0 from npm.
- [ ] Install from GitHub after merge, in an empty project and in one that has 0.1.0. Check the plugin update too.

## Evidence

- [x] Add cases with real files. Each one names the skill that should open and the right answer.
- [x] Count in fresh Codex and Claude Code sessions how often the standalone skills open.
- [ ] Run the cases with files and check the answers, with standalone skills and with the plugin.
- [ ] Compare clean projects with only the skills and installs allowed.

## Hand off

- [x] Update the listing copy.
- [ ] Describe three skills on [the agent page of the documentation](https://purejsimage.com/docs/agents/#skill). It describes 0.1.0. Then take the installation screenshot again.
- [ ] Verify in one live Copilot session and one live Cursor session.
- [ ] Maintainer reviews, tags `v0.2.0` and submits each chosen listing.
