<!-- openspec-policy:start -->
## OpenSpec is required

- Use OpenSpec to plan and track every project change. Follow the project's existing ownership, review, approval, and testing rules.
- If the project has no OpenSpec setup, initialize it from its root with `openspec init --tools none --scope project --profile core --no-animation`. If the CLI is missing, install it with `npm install -g @fission-ai/openspec@latest`. For an existing project, read the code and documentation and capture the current behavior of each affected capability in `openspec/specs/<capability>/spec.md` when first working on it. Keep existing specs and planning records.
- Before implementation, create or reuse a change with `openspec new change <name>`. Follow the project's OpenSpec schema and document the proposal, spec changes, design decisions, and implementation tasks as applicable. Validate with `openspec validate <name> --strict --no-interactive`.
- Update the OpenSpec tasks as work progresses. Verify the implementation against the specs, then archive the completed change with `openspec archive <name>` when applicable project approvals are in place.
<!-- openspec-policy:end -->
