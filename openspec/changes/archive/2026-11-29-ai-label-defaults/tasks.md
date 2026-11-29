# Tasks

## 1. Generic channel-setting defaults

- [x] 1.1 Add `defaultAdditionalSettings`, the merge and the value lookup to `SocialAbstract`; verify with a unit spec (stored wins, missing defaults appended, invalid JSON tolerated, lookup by title)
- [x] 1.2 Return the merged settings from `GET /integrations/list`; verify the menu shows "Additional Settings" for an earlier connected YouTube channel

## 2. YouTube

- [x] 2.1 Add optional `containsSyntheticMedia` ('yes' | 'no') to `YoutubeSettingsDto`, declare the channel default in the provider and send `status.containsSyntheticMedia`; verify with a unit spec of the request body (post value wins, fallback to channel default)
- [x] 2.2 Add the "Altered or synthetic content" select to the YouTube settings component, pre-filled from the channel default; verify in the editor

## 3. TikTok

- [x] 3.1 Declare the channel default in the TikTok and TikTok Business providers and fall back to it for `is_aigc` / `is_ai_generated`; verify with a unit spec (post value wins, fallback)
- [ ] 3.2 Pre-fill "Video made with AI" from the channel default; verify in the editor
- [x] 3.3 Add the new translation keys (en, de), run the Codex language review on the new strings and fix every finding

## 4. Meta platforms

- [x] 4.1 Instagram (both providers), Facebook and Threads: channel default, per-post field, publish-time flag on the right container; verify with unit specs (post value wins, fallback, carousel container only)
- [x] 4.2 Editor checkboxes for Instagram, Facebook (video posts) and Threads, pre-filled from the channel default; translations en/de
- [x] 4.3 Codex language review of the new strings; fix every finding
- [x] 4.4 Deploy and verify the channel menus; confirmed by the owner on the first real posts (Fast Car, 2026-11-29 19:00 UTC on YouTube, Instagram, Facebook, Threads) that the labels display correctly

## 5. Integration checks

- [x] 5.1 Run the Jest suite (93 passed), backend and orchestrator builds and the frontend type check; all green. Root lint could not run: the ESLint config crashes with "Converting circular structure to JSON" on untouched files too (pre-existing, not caused by this change)
- [x] 5.2 Run a pattern-review agent comparing the new code with the existing system and resolve its findings
- [x] 5.3 Deploy to the self-hosted instance and verify the channel menu offers "Additional Settings" for YouTube and TikTok (the owner sets the defaults by hand)

## Workflow follow-up

- Archive the change after the owner approves the deployed behaviour.
