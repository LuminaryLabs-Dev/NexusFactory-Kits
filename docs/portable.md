# Portable factories in Kits 0.2.0

[Browse the objects and matched Studio views](../evidence/0.2.0/README.md) or open the [Panel](../factories/part-panel/1.0.0/factory.nexus) and [Cutting board](../factories/everyday-cutting-board/1.0.0/factory.nexus) documents. Panel is a reusable dependency of both the cutting board and knife block.

This library provides 1,000 editable everyday props in 25 families, 20 shared producers and 49 pre-existing JavaScript registrations. The portable scope is stylized static props. Project-specific art, text, textures, mechanisms, rigging, collisions, LODs, physical fit and final scene acceptance remain with the consuming project.

## Generate or move a factory

Use Node 20 or newer in a trusted checkout. Pin the full Kits commit alongside saved recipes.

```sh
npm ci --ignore-scripts
npm run portable -- discover chair curated
npm run portable -- inspect everyday-dining-chair
npm run portable -- impact part-panel
npm run portable -- compose everyday-cutting-board
npm run portable -- pack everyday-cutting-board .nexusfactory/packages
```

Use `pack all DIRECTORY` for every registered portable package. A package contains the following files.

```text
everyday-cutting-board/1.0.0/
  factory.nexus         Editable producer, typed bindings and source lock
  dependencies.json     Child producer documents
  lock.json             Exact Engine, implementation and child pins
  manifest.json         Controls, services, units and identity
  lifecycle.json        Stage and evidence for this version
  examples.json         Reviewed seed and three input sets
  index.js              Host adapter with lock checks
  package.json          Required Kits peer
  test.mjs              Deterministic replay and export digest checks
  README.md
  CHANGELOG.md
```

Copy the directory to a project where the matching Kits checkout is available as `@luminarylabs/nexusfactory-kits`. For example, install the checkout as a local dependency in that project's root. Run `node test.mjs` inside the moved version. A single Studio download gives the document. The matching adapter and any child producer documents are also required for execution. The full package travels with those children.

The existing SDK remains available. This example runs in the Kits checkout or a consuming project with the pinned dependency.

```js
import { invoke } from "@luminarylabs/nexusfactory-kits/api";
import { writeFile } from "node:fs/promises";

const request = {
  kitId: "everyday-dining-chair", kitVersion: "1.0.0",
  seed: "room-7", production: true,
  params: { width: 46, height: 86, depth: 51, profile: 2, finish: 1 }
};
const generated = await invoke("generate", request);
const saved = await invoke("register", {request, digest: generated.digest});
await writeFile("chair.glb", await invoke("export", {recipeId: saved.id, format: "glb"}));
```

The SDK's `register` saves a verified recipe in the caller's library. The portable CLI's `register` adds a producer to the local source catalog. A saved project recipe and a published generator have different lifetimes.

## Ownership and construction

Engine handles typed producers, binding, execution, forking and receipt reproduction. Kits pins Engine `e092cc47bbd3c4856f3dbf2e020685f5f8dc4de1` from 0.0.6. Its own package metadata still says 0.0.5. Kits owns object shapes, component arrangements and qualification. Studio owns the controls, WebGL previews and downloads. Legacy factories stay on the existing API during incremental migration.

```text
src/portable/inventory.js            shared components and family briefs
  -> library.js + adapter.js           compile document, lock and defineKit manifest
     -> Engine factory service         registered shape operations and child steps
     -> components.js + geometry.js    static mesh, indexed triangles and materials
     -> foundation/sculpt-kit.js       validation, variants, GLB and JSON
  -> src/catalog.js                    same catalog as JavaScript factories
     -> registry.json                  one active registration per ID
     -> Studio and SDK
```

Each design specifies a stable slug, width, height and depth in centimetres, followed by ordered components. The five runtime controls are the three dimensions, form profile (1–3) and finish (1–5). Dimensions span 60–140% of each brief. GLB uses metres, Y up and a support-centred pivot. An explicit seed reproduces finish and geometry. A profile can change corner curvature, taper, wall thickness, repetition or section. Some changes are subtle. Size, finish, seed, version and component count never earn extra object credit.

A form token such as `slatted:4` sets a repeat count. `panel@90,5,42,0,43,0,2` fits a panel to a local envelope. Values give width, height, depth, centre X, base Y, centre Z and palette slot. The last four are optional. Final assembly bounds scale to the brief. See [the shape vocabulary](../src/portable/components.js). A shared producer is a locked dependency when a step matches its registered form. Other operations resolve directly through the trusted shape service. Unknown forms and out-of-range arguments fail.

## Stage policy

Each version progresses independently. `src/portable/lifecycle.js` enforces the order and evidence. Studio reads the stage from the registry and checks it against the loaded module. A new review keeps the same implementation fingerprint. New code, source inputs or dependencies require fresh qualification.

| Stage | Gate | Use |
| --- | --- | --- |
| scaffolded | Identity, brief, contract, dependencies | Inspect |
| prototyped | Executed example | Preview |
| functional | Valid and invalid parameter checks | Preview |
| composable | Parent and receipt replay | Preview |
| validated | Geometry, export, reopen, three distinct hashes | Preview |
| in-review | Matched views and stated limits | Preview |
| curated | Named acceptance, reason and matching proof | Production |
| deprecated | Replacement and migration guidance | Compatibility preview |
| archived | Retained archive pointer | Inspect and recover an earlier pin |

Use the **curated** filter in Studio for reviewed producers. **Production + legacy** preserves older registrations. Production campaigns and explicit SDK production requests gate portable versions. Unsupported revisions, cycles, missing pins, disabled drafts and invalid inputs fail. Approval is an evidence record within trusted sources. It is not a cryptographic signature. Only load repositories and modules you trust.

## Authoring and the Codex plugin

From the checkout, `codex plugin marketplace add "$PWD"` and `codex plugin add nexus-factory-kit@luminary-nexusfactory` install the optional local plugin. The [skill](../plugins/nexus-factory-kit/skills/nexus-factory-kit/SKILL.md) and [launcher](../plugins/nexus-factory-kit/scripts/factory.mjs) use the same commands as the CLI. Search existing kits and check impact before adding an ID.

```sh
npm run portable -- scaffold .nexusfactory/draft Sample-widget 40 80 41 panel feet
npm run portable -- register .nexusfactory/draft/factory.nexus
npm run portable -- check everyday-sample-widget
npm run portable -- validate everyday-sample-widget .nexusfactory/proofs
npm run portable -- review everyday-sample-widget
```

Registration updates the source checkout. A draft is inspectable and cannot generate through the public services. The qualification command opens it in isolation. It writes an ID-specific JSON receipt, three GLBs and an evidence JSON. For each next stage, run `npm run portable -- promote ID STAGE EVIDENCE_JSON PROOF_DIR`. Carry forward the matching ID, version and fingerprint. Add `views` and `limitations` for review. Add `reviewer`, `reason` and `decision` for curation. Only `accept` advances. The command reopens and regenerates the exports before curation. An unresolved issue stays in review. Keep the evidence with the release.

## Revise, migrate or roll back

1. Use `npm run portable -- version ID 1.0.1 next.nexus` to draft a revision. Use a patch for compatible fixes, minor for compatible additions and major for breaking changes. The original remains active.
2. Edit the design, then run `npm run portable -- recompile next.nexus candidate.nexus`. The host recomputes steps, pins and fingerprint. Keep the original document immutable.
3. Append `--candidate candidate.nexus` to check, compose, validate, inspect, promote or pack the same ID. Candidate review data lives next to that document. Use a fresh review file after changing the candidate.
4. Use `impact ID` and `migration OLD_ID NEW_ID` to plan replacements. For a reviewed leaf, run `npm run portable -- adopt ID PROOF_DIR --candidate candidate.nexus`. Adoption rechecks the release in the working checkout. Single-ID adoption refuses a shared change with dependents. Update and requalify the affected parents together, retaining their original source pins.
5. Run `npm run portable:snapshots -- --write` to add immutable documents, then `npm run validate`. Review the registry diff and test Studio against that exact candidate. Never overwrite an existing published snapshot.
6. If a revision fails, leave the active version alone. After a regression, withdraw the affected selection and restore the last passing Kits commit through **Developer → Kits revision** in Studio. Reinstall that same pinned peer for file replay. Check recipe fingerprints, dependencies and exports before returning to production. The last legacy baseline is Kits `4334d1f2e72a21c606773a9819ac9bf925545767` and Studio `62691d48c87a647cded3a51b2f7de757b41b5057`.

## Reproduce the 0.2.0 evidence

```sh
npm run validate
npm run portable -- check
npm run portable:qualify -- .nexusfactory/proofs 1000
npm run portable:proofs -- .nexusfactory/proofs
npm run portable:audit -- .nexusfactory/proofs
```

The qualification order covers the shared set, then one object per family in rotation. For a smaller pass, substitute 1, 25, 100, 250, 500 or 750. Add `--resume` to reuse matching receipts after checking their GLB bytes. The [wave ledger](../evidence/0.2.0/waves.json) reconciles the final accepted set against those checkpoints. Technical checks ran by wave. The visual review and corrections ran by family.

[Technical proofs](../src/portable/proofs.js) pin the manifest, Engine sample, proof digest and default/minimum/maximum GLB hashes. [Decisions](../src/portable/decisions.js) pin the proof digest, sheet and ordinal separately. The original proof index can be reproduced with the commands above. Raw GLBs and working receipts are generated locally. The full reference is checked by `npm run portable:reference`. For a new release, use a new evidence directory and review against that revision. Changing a proof cannot grant approval.

The independent reader verifies IDs, versions, parameters, seed, positions, indices, material bindings and root metadata. The audit also screens component bounds for gaps except for the two separate knee pads, checks repeated normalized geometry and flags close component layouts with matching primitive types and bounds within 5% on every coordinate. These are conservative shape checks. They cannot certify mechanical joints, physical clearances or complete surface contact.

The visual decision is an AI review of matched three-quarter Studio thumbnails at three profiles. It covers silhouette, visible supports, finish and broad construction at prop scale. Subtle differences, hidden surfaces, scene placement, close-up art and animation require project review. See [validation](validation.md) for the tested environment and rollout limits.
