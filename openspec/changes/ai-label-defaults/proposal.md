# Proposal

## Why

Every post of the self-hosted Verse Afterglow channels must carry the platform's native AI label, but Postiz cannot set it for YouTube at all and only offers TikTok's label as a per-post checkbox that defaults to off. Setting it by hand on every post is error-prone, so the owner wants a per-channel default that each post can still override.

## What Changes

- YouTube posts gain an "Altered or synthetic content" setting that is sent to YouTube as `status.containsSyntheticMedia` when the video is uploaded.
- YouTube and TikTok (both the TikTok and the TikTok Business provider) channels offer a channel setting "AI-generated content" in the channel's "Additional Settings", also for channels connected before this change.
- The post editor pre-fills the AI-label field of a YouTube or TikTok post from that channel setting; the user can still change it per post.
- A post that does not carry the AI-label field (for example one created through the public API or by the AI agent without it) is published with the channel setting.
- Facebook, Instagram and Threads stay unchanged: the Meta Graph API has no AI-label flag.

## Capabilities

### New Capabilities

- `channel-ai-label`: the AI label of a published video, its per-channel default and its per-post override.

### Modified Capabilities

None.

## Impact

- Backend libraries: `social.abstract.ts` (generic channel-setting defaults), `youtube.provider.ts`, `tiktok.provider.ts`, `tiktok.business.provider.ts`, `youtube.settings.dto.ts`.
- Backend API: `GET /integrations/list` returns the provider's default channel settings merged with the stored ones (stored values win). No database migration; the `additionalSettings` column keeps its format.
- Frontend: YouTube and TikTok settings components, English and German translation keys.
- No workflow or activity signature changes: the provider already receives the full channel row when it publishes.
