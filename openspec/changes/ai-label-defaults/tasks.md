# Tasks

## 1. Generic channel-setting defaults

- [x] 1.1 Add `defaultAdditionalSettings`, the merge and the value lookup to `SocialAbstract`; verify with a unit spec (stored wins, missing defaults appended, invalid JSON tolerated, lookup by title)
- [ ] 1.2 Return the merged settings from `GET /integrations/list`; verify the menu shows "Additional Settings" for an earlier connected YouTube channel

## 2. YouTube

- [x] 2.1 Add optional `containsSyntheticMedia` ('yes' | 'no') to `YoutubeSettingsDto`, declare the channel default in the provider and send `status.containsSyntheticMedia`; verify with a unit spec of the request body (post value wins, fallback to channel default)
- [ ] 2.2 Add the "Altered or synthetic content" select to the YouTube settings component, pre-filled from the channel default; verify in the editor

## 3. TikTok

- [x] 3.1 Declare the channel default in the TikTok and TikTok Business providers and fall back to it for `is_aigc` / `is_ai_generated`; verify with a unit spec (post value wins, fallback)
- [ ] 3.2 Pre-fill "Video made with AI" from the channel default; verify in the editor
- [x] 3.3 Add the new translation keys (en, de), run the Codex language review on the new strings and fix every finding

## 4. Integration checks

- [ ] 4.1 Run lint from the root, the Jest suite and the backend and frontend builds; all green
- [x] 4.2 Run a pattern-review agent comparing the new code with the existing system and resolve its findings
- [ ] 4.3 Deploy to the self-hosted instance and verify the channel menu offers "Additional Settings" for YouTube and TikTok (the owner sets the defaults by hand)

## Workflow follow-up

- Archive the change after the owner approves the deployed behaviour.
