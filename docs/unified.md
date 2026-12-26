# NexusFactory Kits 0.3.0

Start with the desired output. Search for it before opening any implementation files. Reuse a matching factory, adjust its inputs, compose it with another factory, then consider extending it. Add a new implementation only for a remaining gap.

## First run

Use Node 22 or a compatible newer Node release from a trusted checkout. Install with `npm ci --ignore-scripts`.

```sh
npm run portable -- discover solar curated
npm run portable -- inspect solar-system
npm run portable -- impact atlas
npm run portable -- compose solar-system
npm run portable -- run solar-system '{"seed":"42","production":true,"params":{"days":15}}'
npm run portable -- check
npm run portable -- pack solar-system .nexusfactory/library
node .nexusfactory/library/solar-system/1.0.0/test.mjs
```

The [Codex skill](../plugins/nexus-factory-kit/skills/nexus-factory-kit/SKILL.md) and its Node launcher take these same arguments. Install from the [existing local marketplace](portable.md#authoring-and-the-codex-plugin). The CLI prints receipts. Use the SDK to consume the product.

```js
import {invoke} from '@luminarylabs/nexusfactory-kits/api'
import {getDocument, executeDocument, getHistoryFor} from '@luminarylabs/nexusfactory-kits/unified'

const request = {kitId:'solar-system', seed:'42', params:{days:15}, production:true}
const result = await invoke('generate',request)
const proof = await invoke('validate',{request,digest:result.digest})
if(!proof.valid) throw Error('Replay failed')
const document = getDocument(request.kitId)
const {kitId,...inputs} = request
const run = await executeDocument(document,inputs,{parent:true})
console.log(run.product.bodies,run.receipt.digest,getHistoryFor(kitId).stage)
```

## One registration per ID

The existing `nexusfactory.registry/1` envelope keeps all 1,069 renderable `kits`. A legacy generator's new producer info lives at `m.producer`. Keep the old manifest fingerprint for saved requests. The 1,020 original portable records still carry their own lifecycle. The additional 108 nonstandard outputs live under `recipes`. The eight specialist routes in `experiences` reference existing producers. They contribute no extra IDs.

`createRegistry().listProducers()`, `getProducer(id)` on a populated registry and `catalog` in the unified module expose a single view. Read stage, family, dependencies and evidence before loading sources. `invoke('discover',{stage:'curated'})` filters out proposals. The original ten SDK, HTTP and MCP commands remain available. [Transport reference](universal.md). Existing `operator`, `kind`, `kitId`, linked requests and numeric profiles remain valid. For new workflows use `kitId` and `params`. A request with `production:true` requires a curated identity. Pass `kitVersion` to guard the active version. Recipe provenance and original output evidence are checked during replay.

| Output | Implementation | Use |
| --- | --- | --- |
| Shapes, components and assemblies | `src/portable/`, `part-*`, `component-assembly` | Use `params.objectId` to recompose a design or supply fitted forms, dimensions and profile. |
| Mesh, image, sprite, terrain and Kestrel | `src/native.js`, `src/unified/bridge.js` | Direct JS providers keep the original services, validation and supported export formats. |
| Operations and specialist recipes | `src/unified/definitions.js`, `workflow.js` | Typed request to structured product. Read `lookup(id).example` for inputs. Pass state explicitly between calls. |
| Three.js ports, SDF and tools | `src/unified/special.js` | World transforms, meshes or fields in JSON. Triceratops uses local Node. Install the pinned Three.js development dependency for geometry tools. |
| Production | `batch-production`, `src/production/` | Validated per-item receipts. For files use the existing campaign CLI and exports. |

The Engine service executes the locked `.nexus` steps. A native operation retains large arrays in its own invocation and publishes the identity and digest after validation. SDK callers keep their artifact. A workflow returns `product` plus the receipt. Inputs, runtime pins and parent context are part of a receipt. Compare identical requests in identical contexts. In the new workflow output, spatial values used by forest, form and coastal reconstruction and port matrices are normalized to nine decimal places to avoid runtime differences. The original generators and API numeric profiles stay unchanged.

## Author and review

1. Check [reuse decisions](../evidence/0.3.0/reuse.json). Existing shared parts cover plain construction. Fitted shapes can use the existing component placement grammar. Check `impact ID` before changing a dependency.
2. For a new everyday shape or revision follow [draft registration, proofs and adoption](portable.md#authoring-and-the-codex-plugin). For another output use a unique ID, semantic version, provider, family, editor, bounded example, runtime and dependencies in `definitions.js`. Implement its branch in the existing workflow dispatcher or keep its native operation in the original domain. Keep renderers in Studio. Use a fresh version for changed published behavior.
3. Run `npm run registry:build`. Provider pins deliberately include the shared source closure in [providers.json](../evidence/0.3.0/providers.json). Treat changes to that closure as a coordinated revision of affected snapshots. A mismatched old proof stops loading. Keep the released checkout pinned. In a candidate remove superseded proof and decision records, rebuild the pins, then dry-check dependencies. Never overwrite an accepted snapshot or promote a failed check.
4. Use `RECORD_PATH=.nexusfactory/technical.json node scripts/verify-unified.mjs --record` in the candidate. Create the evidence directory first. For a dependency chain, use `ONLY=factory-environment-mills` first and register the successful proof in `src/unified/evidence.js` before running the layout. Inspect failures, outputs and export hashes. Only adopt complete successful records. The recorder cannot grant review approval. Use `--snapshots --check` to create missing immutable documents and check the existing ones.
5. The [nine stages](portable.md#stage-policy) are shared. A new producer begins scaffolded. Provide stage-specific evidence for prototyped, functional, composable, validated and in-review. A complete technical record defaults to validated. Curated needs a separate named acceptance, reason, scope, views and proof digest in `src/unified/decisions.js`. A replacement and migration note move a reviewed record to deprecated. Add the archive reference for archived. `promote` checks all preceding stages in order. Inspection remains available when execution is disabled.
6. Run `npm run validate`, `npm run unified:check` and `npm run portable -- check`. Generate a new release inventory with `node scripts/audit-unified.mjs --save` and compare using `npm run unified:audit`. Only update release evidence when preparing a reviewed release.

## Move, replay and roll back

Use `npm run portable -- pack all .nexusfactory/library` followed by `npm run unified:packages -- .nexusfactory/library`. The packer writes each version directory with its document, manifest, dependency documents, lock, lifecycle, examples, entry point, test, README and changelog. The package needs the matching Kits peer and pinned Engine. Run package tests only on trusted code. The repository stores one canonical snapshot and materializes support files on demand.

Keep the exact source commit alongside each package. For a historical producer install the matching source revision as the peer, then run its package test. In Studio use Developer settings to open the matching registry. To restore the previous release deploy Studio `83e16ab03690a81ad4dfe43b2d5e37df768454d1` and select Kits `02beb811a9ddf1aa0534f771e5096c92379540b7`. Save both progress keys before rollback. A 0.2 client reads the old key and cannot interpret 0.3-only workflow requests. Keep new saves for re-upgrade.
