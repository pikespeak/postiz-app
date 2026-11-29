# Design

## Context

Postiz already stores per-channel settings in `Integration.additionalSettings` (a JSON array of `{title, description, type, value}`), edits them in the channel menu's "Additional Settings" modal and passes them to providers (X uses it for "Verified"). The array is only filled when a provider returns it at connect time, so channels connected earlier hold `[]` and the menu entry stays hidden. At publish time `getPostsList` loads the post with the full integration row, so providers can read `additionalSettings` without changing a workflow or activity.

## Goals / Non-Goals

**Goals:**
- A per-channel AI-label default for YouTube and TikTok that works for already connected channels without reconnecting or a data migration.
- The per-post value always wins; the default only fills the gap.

**Non-Goals:**
- Facebook photo and text posts (Meta documents `is_ai_generated` for videos only).
- TikTok photo posts and TikTok `UPLOAD` (draft) mode: TikTok has no AI flag there; behaviour stays as documented in `TikTokDto`.
- Translating provider-defined setting titles (the X "Verified" setting is not translated either).

## Decisions

1. **Reuse `additionalSettings` instead of a new column.** It already has storage, an API (`POST /integrations/:id/settings`), a UI and is passed to providers. Alternative: a new `postDefaults` column plus UI — more code, a migration and a second settings concept.
2. **Providers declare `defaultAdditionalSettings`; the list endpoint merges them.** `SocialAbstract` gets an optional `defaultAdditionalSettings` list and a generic merge (stored entries win by `title`, missing defaults are appended). The `/integrations/list` controller returns the merged JSON string. Saving the modal persists the full list, so the choice survives reconnects (reconnecting only writes `additionalSettings` when the provider returns some at authentication, which YouTube and TikTok do not). Alternative: return the setting from `authenticate` — requires every channel to reconnect, and a reconnect would reset the stored value.
3. **Publish-time fallback in the provider.** A generic `SocialAbstract` helper reads a channel setting value by title. YouTube sends `containsSyntheticMedia` from the post setting when present, otherwise from the channel setting; TikTok does the same for `is_aigc` / `is_ai_generated`. This keeps API- and agent-created posts labelled and keeps provider-specific logic in provider files.
4. **Editor default from the channel setting.** The YouTube select and the TikTok checkbox register their default value from the selected channel's merged `additionalSettings`, the same `register(name, { value })` pattern the other fields use.
6. **Meta: label the container that gets published.** Instagram and Threads reject the flag on carousel children, so the provider sets it on single containers and stores it in `pendingData` for the carousel container that `finalizePost` creates. `pendingData` is provider-owned state, not an activity signature; pending posts created before the deploy simply lack the field and publish without the label. Facebook sends `is_ai_generated` in the `/{page-id}/videos` body; Meta's reference lists it for Page videos and `video_reels`. Threads has no settings DTO, so its field is a plain registered checkbox like the thread-finisher fields.
5. **YouTube field as `'yes' | 'no'`, optional.** Mirrors `selfDeclaredMadeForKids`; optional keeps every existing client and stored post valid.

## Risks / Trade-offs

- [A scheduled post without the field follows the channel setting at publish time, not at scheduling time] → Affects API/agent posts without the field and YouTube posts scheduled in the editor before this change (they have no `containsSyntheticMedia`); TikTok editor posts already store `video_made_with_ai`. Intended: turning the default on also labels those pending YouTube posts. Documented in the spec.
- [YouTube now always sends `containsSyntheticMedia` (false when off) instead of omitting it] → The API accepts a boolean; false equals YouTube's default.
- [A saved channel setting keeps its stored description] → Same as X "Verified"; later wording changes in code don't reach channels that already saved the modal.
- [Matching by title couples stored entries to the English title] → Same convention as X "Verified"; titles are constants in the provider and must not be renamed.
- [`GET /integrations/list` shape] → Only the content of the existing `additionalSettings` string changes for YouTube, TikTok, Instagram, Facebook and Threads channels; consumers already parse it as an array of settings. Public API and MCP do not return it.

## Migration Plan

No data migration. Deploy the new image; existing channels show the setting with value off until the owner turns it on. Rollback: deploy the previous image; stored entries are ignored by the old code (the max-length callers only look for "Verified").

- [Facebook `/videos` may ignore `is_ai_generated`] → Verified on the first real post; fallback is switching to `video_reels` in a follow-up change.
