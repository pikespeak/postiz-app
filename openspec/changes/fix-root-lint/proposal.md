# Proposal

## Why

Root lint crashed with "Converting circular structure to JSON": `eslint-config-next` 16 ships native flat configs and needs ESLint 9, but the repo ran ESLint 8.57 through `FlatCompat`. The project rule "lint runs from the root" could not be followed.

## What Changes

- ESLint 8.57.0 → 9.39.5 (devDependency, pnpm).
- `eslint.config.mjs` imports `eslint-config-next/core-web-vitals` and `/typescript` directly; `.eslintignore` (unsupported in ESLint 9) replaced by `ignores`; `apps/frontend/public/**` (vendored scripts) ignored; `*.cjs` may use `require`.
- React Compiler rules added by react-hooks v7 (set-state-in-effect, refs, immutability, use-memo, preserve-manual-memoization, static-components, purity, incompatible-library) warn instead of erroring: the app does not use the React Compiler. `rules-of-hooks` stays an error.
- New root script `pnpm run lint` (`eslint apps libraries`).
- The remaining pre-existing errors are fixed: conditional hooks in the unused `usePageVisibility` helper (and its listener cleanup), `Object` → `object` in two decorator signatures, and documented `require('file-type')` exceptions (the package is ESM-only).

## Capabilities

No spec-level behavior change (tooling only); `skip_specs: true`.

## Impact

`package.json`, `pnpm-lock.yaml`, `eslint.config.mjs`, `.eslintignore` (removed), four upload files (comments only), two decorator files (type only), `use.is.visible.tsx` (unused helper).
