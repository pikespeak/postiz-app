# Proposal

## Why

Every post of the self-hosted Verse Afterglow channels must carry the platform's native AI label, but Postiz cannot set it for YouTube at all and only offers TikTok's label as a per-post checkbox that defaults to off. Setting it by hand on every post is error-prone, so the owner wants a per-channel default that each post can still override.

## What Changes

- YouTube posts gain an "Altered or synthetic content" setting that is sent to YouTube as `status.containsSyntheticMedia` when the video is uploaded.
- YouTube and TikTok (both the TikTok and the TikTok Business provider) channels offer a channel setting "AI-generated content" in the channel's "Additional Settings", also for channels connected before this change.
- The post editor pre-fills the AI-label field of a YouTube or TikTok post from that channel setting; the user can still change it per post.
- A post that does not carry the AI-label field (for example one created through the public API or by the AI agent without it) is published with the channel setting.
- Instagram (`is_ai_generated` on the media container, carousel container only), Facebook Page videos (`is_ai_generated`) and Threads (`is_made_with_ai` on the creation container, carousel container only) get the same channel default and per-post field. Meta added these self-disclosure flags to its APIs (Instagram changelog 2026-06-22).
- Facebook photo and text posts stay unlabeled: Meta documents the flag for video only.

## Capabilities

### New Capabilities

- `channel-ai-label`: the AI label of a published video, its per-channel default and its per-post override.

### Modified Capabilities

None.

## Impact

- Backend libraries: `social.abstract.ts` (generic channel-setting defaults), `youtube.provider.ts`, `tiktok.provider.ts`, `tiktok.business.provider.ts`, `instagram.provider.ts`, `instagram.standalone.provider.ts`, `facebook.provider.ts`, `threads.provider.ts`, `youtube.settings.dto.ts`, `instagram.dto.ts`, `facebook.dto.ts`.
- Backend API: `GET /integrations/list` returns the provider's default channel settings merged with the stored ones (stored values win). No database migration; the `additionalSettings` column keeps its format.
- Frontend: YouTube, TikTok, Instagram, Facebook and Threads settings components, English and German translation keys.
- No workflow or activity signature changes: the provider already receives the full channel row when it publishes.
