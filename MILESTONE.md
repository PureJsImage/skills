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
- [ ] Verify the short GitHub install command from the default branch after merge.
- [ ] Verify in Copilot and Cursor. Record the version and immutable SHA for review.
- [ ] Maintainer reviews, tags and submits each chosen listing. Track approvals separately.
