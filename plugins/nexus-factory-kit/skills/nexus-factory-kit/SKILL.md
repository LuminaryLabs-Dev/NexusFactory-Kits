---
name: nexus-factory-kit
description: Discover, scaffold, register, validate, review, promote, package and migrate portable .nexus producers in a NexusFactory-Kits checkout.
---

Work in the requested NexusFactory-Kits checkout. Verify its origin and revision. Read AGENTS.md and docs/portable.md first. Use the repository's Node toolchain. Confirm the package name is @luminarylabs/nexusfactory-kits before using these commands. Keep application-specific recipes in the consuming project.

1. Search with `npm run portable -- discover QUERY curated`. Read `inspect ID` for the contract and pins. Check legacy entries with the existing JavaScript discover API before proposing a new ID.
2. Check `impact ID`, `check ID` and `compose ID`. Prefer a proven producer. Use `pack ID DIR` to export an editable document, lock, dependencies and examples. Use the pinned checkout for replay.
3. When adding a producer is requested, run `scaffold DIR Slug WIDTH HEIGHT DEPTH OP ...` using registered operations and centimetres. Run `register DIR/factory.nexus` in the working checkout, then rebuild the registry. This registers a disabled draft. The JavaScript register command saves a project recipe and has a separate purpose.
4. Run `validate ID DIR` to generate three independent proof files and a receipt. Use `review ID` and inspect the rendered outputs. Report technical failures, visible defects and the acceptance decision separately. Mark unresolved work in review. Never infer acceptance from generation alone.
5. `promote ID NEXT EVIDENCE_JSON DIR` advances one stage with matching evidence. Require a named reviewer, reasons, view reference and the three verified GLB digests before curation. Keep old releases pinned. Run `version ID NEW_VERSION DESTINATION` to draft a candidate without replacing the active version. Use `migration OLD NEW` to inspect compatibility.
6. Use `npm run validate` and the Studio registry validator on the candidate. Report exact counts, revision, affected parents, evidence paths and limitations. Preserve prior pins until changes are approved. Only publish changes within the user's authorized scope.

For a revised ID, use `recompile EDITED_FILE NEW_FILE` after editing the design. Pass `--candidate NEW_FILE` to check, inspect, validate, promote and pack that version in isolation. Only when approved, run `adopt ID PROOF_DIR --candidate NEW_FILE` in the authorized checkout, then create and check the immutable snapshots. Keep the original pinned sources. Shared updates with dependent pins require reviewing the affected parents first.

Subcommands above follow `npm run portable --`. The plugin also provides `scripts/factory.mjs` relative to its installation root. Invoke it with Node from the trusted Kits root and pass the same subcommands. Never edit registry.json by hand. Only trusted producer documents, operation names and dependency pins are accepted.
