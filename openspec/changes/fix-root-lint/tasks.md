# Tasks

## 1. Lint tooling

- [x] 1.1 Upgrade ESLint to 9.39.5 and switch to native flat configs; verify `pnpm run lint` no longer crashes
- [x] 1.2 Ignore vendored `apps/frontend/public/**`, allow `require` in `*.cjs`, downgrade React Compiler rules to warnings; verify the error list only holds project code
- [x] 1.3 Fix the remaining errors; verify `pnpm run lint` exits 0 (0 errors, 695 warnings) and the Jest suite stays green (93 passed)
