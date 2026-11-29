# Tasks

## 1. Backend

- [x] 1.1 Repository `getProviderSettings` (minimal select) and service `getProviderSettings` / `updateProviderSettingValues`; verify with `integration.service.settings.spec.ts` (defaults merged, 404, value stored, unknown title, wrong type, regex)
- [x] 1.2 Public API `GET`/`PUT /public/v1/integrations/:id/settings` with `UpdateIntegrationSettingsDto`; verify with the backend build and a live call after deploy
- [x] 1.3 MCP tools `integrationSettings` and `integrationSettingsUpdate`, registered in `tool.list.ts`; verify with the backend build and a live MCP `tools/list` after deploy

## 2. Verification

- [ ] 2.1 After deploy: read the YouTube channel settings through the public API and confirm "AI-generated content" is true
