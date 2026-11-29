# Proposal

## Why

Agents (MCP `integrationSchema`, public API `/integrations/:id` schema) learn a platform's post settings from the settings DTO's JSON schema. Threads had no DTO, so `is_made_with_ai` was invisible, and YouTube's `containsSyntheticMedia` had no description.

## What Changes

- New `ThreadsDto` with an optional, documented `is_made_with_ai`; registered for `threads` in the provider settings map, on the Threads provider and in the Threads editor component.
- `containsSyntheticMedia` on `YoutubeSettingsDto` gets a JSON-schema description.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `channel-ai-label`: adds that every AI-label post field is discoverable and documented in the settings schema agents read.

## Impact

`threads.dto.ts` (new), `all.providers.settings.ts`, `youtube.settings.dto.ts`, `threads.provider.ts`, frontend `threads.provider.tsx`. Threads posts are now validated against `ThreadsDto`; its only field is optional, so existing posts and clients stay valid.
