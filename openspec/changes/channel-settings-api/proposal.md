# Proposal

## Why

A channel's settings (`Integration.additionalSettings`, for example the "AI-generated content" default) could only be read and changed in the channel menu of the web app. An agent that schedules posts through the public API or MCP had to drive a browser to switch them.

## What Changes

- Public API: `GET /public/v1/integrations/:id/settings` returns the channel's settings with the provider defaults merged in (title, description, type, value); `PUT /public/v1/integrations/:id/settings` changes the values of existing settings.
- MCP: `integrationSettings` (read) and `integrationSettingsUpdate` (change values).
- Only values change: unknown titles are rejected, checkbox settings take booleans, text settings take strings (at most 1000 characters) that match the provider's own regex; a regex stored in the column is ignored, so stored data cannot trigger catastrophic backtracking. Titles, descriptions and types stay as the provider defines them.
- Responses contain only title, description, type and value.
- Naming note: the existing `GET /public/v1/integration-settings/:id` returns the posting rules and settings schema of a channel; the new `/integrations/:id/settings` returns the channel's setting values.
- Owner decision 2026-11-29: expose read and value updates (not creation of new entries). The column holds provider-defined settings such as "Verified" (X) and "AI-generated content", no credentials.

## Capabilities

### New Capabilities

- `channel-settings`: reading and changing a channel's settings outside the web app.

### Modified Capabilities

None.

## Impact

New DTO `integration.settings.dto.ts`; `IntegrationRepository.getProviderSettings` (select of `providerIdentifier` and `additionalSettings` only); `IntegrationService.getProviderSettings` / `updateProviderSettingValues`; two endpoints in `public.integrations.controller.ts`; two MCP tools registered in `tool.list.ts`. Writes go through the existing `updateProviderSettings` (select `id`). No migration.
