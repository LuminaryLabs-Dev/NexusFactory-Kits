# 0.3.0 migration spine

**Goal** — Give each reusable implementation a stable producer identity. Preserve old requests. Make the specialist tools consumers of one library. The baseline is Kits `02beb811a9ddf1aa0534f771e5096c92379540b7` and Studio `83e16ab03690a81ad4dfe43b2d5e37df768454d1`.

## Inventory and decisions

| Pass | Finding and decision | Evidence |
| --- | --- | --- |
| 1. Inventory | Keep all 1,000 objects, 20 shared and 49 generator identities. Kestrel's 20 and the 10 environments are already included. Keep the eight editors in Studio. The 326 planned or experimental work items stay out of the active count. | [Migration inventory](inventory.json) |
| 2. Contract | Retain provider code and use Engine documents with a supply and check step. Version documents beside the existing ones. Emit the complete movable package on demand. | [Source closure](providers.json), [contract](../../src/unified/contract.js) |
| 3. Reuse | 298 original objects have a direct helper dependency. Check all 1,000, including the other 702. The 248 form names resolve to a reused part, a shared pattern or an existing shape operation. 671 designs have at least one shared pattern available through composition. Preserve original lock files. | [Decisions by form and consumer](reuse.json), [reconstruction test](../../tests/unified.test.mjs) |
| 4. Migration | Wrap all 49. Include 63 existing operations, 14 additional shared patterns and 31 specialist or production recipes once each. The 27 XR fixtures and 512 Atlas forms use selectors in two producers. No ID retired. | [Definitions](../../src/unified/definitions.js), [supply paths](../../src/unified/workflow.js) |
| 5. Lifecycle | A layout failed when its provider was a draft. Qualify the environment first. Check child readiness, evidence digest, snapshot, version and duplicate IDs. | [Technical records](../../src/unified/evidence.js), [review decisions](../../src/unified/decisions.js) |
| 6–8. Studio | Discover, Create, Collection and Progress load the same registry. Preserve deep links and legacy local storage. Keep the specialist editors and isolate advanced tools. | Studio repository release documentation and browser checks |
| 9. Agents | Use the [reuse-first workflow](../../docs/unified.md) and the same commands in the [plugin](../../plugins/nexus-factory-kit/skills/nexus-factory-kit/SKILL.md). Verify matching production receipts for SDK, MCP and plugin CLI. | [Tests](../../tests/unified.test.mjs) |
| 10. Regression | Regenerate 3,060 reviewed GLBs. Reopen the portable packages after relocation. Compare original API manifests and replay old and new exported requests on each side of the migration. | Results below |

Each inventory row contains ID, version, classification, purpose, editor or category, dependencies and evidence digest. The header identifies the owner, consumers, selectors, editor routes and existing production aliases. The [original review gallery](../0.2.0/README.md) stays with its release.

| Studio consumer | Reusable source | Boundary |
| --- | --- | --- |
| XR Lab | `xr-fixture` over `src/kestrel/fixtures.js` | Interaction metadata and anchors. Controller input and tracking are editor behavior. |
| Kestrel | `factory-object-vehicle-kestrel-*` | Shared hardware, instruments, structural pieces and assemblies. Stage and sheet tools stay in Studio. |
| Nexus Sequences | `encounter-sequence`, `encounter-stage` | Choice state and staging. Existing encounter documents remain usable. |
| Environments | `factory-environment-*`, `environment-layout` | Layout and render inputs. Existing Blender scripts need local Blender for final imagery. |
| Living Atlas | `atlas`, `atlas-design`, `atlas-patch`, `forest`, `frontier-*`, `expedition` | World, biome, growth, actors and settlement data. |
| Orrery | `solar-system`, `planet-terrain`, `stellar-survey` | Orbits, positions, survey and terrain. |
| Production | `batch-production`, original tree and mask documents in `src/producers.js` | Reuse existing growth, curve, wood, foliage, assembly, validation and mask operations. Campaign CLI remains the file-producing host. |
| Factory Lab | 63 operators, calculations, settlement, repair, contact, fit and component assembly | Preserve old command syntax and recipe proofs. |

Fish, horror and terrain utilities consume native registrations. Distinct local providers include the SDF tool, amethyst, coral, Triceratops and the six Relics paths. Tool web shells, batch launchers, renderers, inspectors, fixtures, validation commands and data presets are consumers or configurations. They do not add independent generator counts. Triceratops needs Node file access.

## Technical acceptance

The generated registry digest is `sha256:9a7b0d9bb789bd200af48edb403e1e814b9f3acaa10f2996cf3a81676ad5a2be`. The inventory contains 1,177 active identities.

- Kits validation passed 168 tests, along with the demo and coral render checks. Original validation passed 164 tests.
- The 1,020 prior producers passed regeneration, independent GLB reads and three-hash comparison with the prior proof collection. The similarity audit flagged zero pairs. All 1,000 object component lists matched their original default-profile geometry instructions.
- The 157 new document paths passed pinned input, altered-step rejection, parent composition, deterministic same-request replay and three seeded requests per identity. All 49 native wrappers matched the original generator artifact hash. Each native provider's first advertised export was checked with a GLB reader, PNG signature or JSON parser as appropriate. Recipe products survived JSON round-trip and digest comparison. Configuration hashes include the request. Seed-independent operations can return identical bytes. These are technical checks. No new art or physical simulation approval is implied.
- All 1,177 moved package tests replayed successfully with the matching peer installed. The registry validator pulled, generated, validated and exported all 1,069 visual kits. All 107 browser-capable workflow examples produced the Node receipt for the same request. The six floating-point discrepancies discovered during the first comparison were fixed at the workflow boundary.
- All ten SDK commands remain present. Every old manifest matched after excluding the new producer field. Replayed 51 JSON envelopes in each direction across the baseline and candidate, covering the 49 native generators, a shared producer and an everyday design. This tests compatibility with reproducible recipes. No private customer save files were used.

For reproduction, release, limits and rollback see [the operator guide](../../docs/unified.md).
