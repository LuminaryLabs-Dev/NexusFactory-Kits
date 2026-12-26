# Discover and remix in 0.4.0

Start in [Studio](https://luminarylabs-dev.github.io/NexusFactory-Studio/) or use a trusted Kits checkout and Node 22. A draft is private to the project. A saved model records one request. A factory copy carries its own identity, version, default request, compiled steps and dependency locks.

## Find an existing solution first

Search for an outcome, check the example and inspect the consumer list before extending anything. Customize an existing model for one output. Duplicate for reusable changes. Keep the published original and dependent projects pinned.

```sh
npm ci --ignore-scripts
npm run remix -- find "wooden dining chairs"
npm run remix -- inspect everyday-dining-chair
npm run remix -- duplicate everyday-dining-chair chair.nexus
npm run remix -- support chair.nexus pedestal.nexus Pedestal
npm run remix -- validate pedestal.nexus
npm run remix -- export pedestal.nexus chair.glb glb
npm run remix -- review pedestal.nexus chair.review.json "Use a pedestal to free up legroom"
npm run remix -- check-review chair.review.json
```

Files are written with exclusive creation. Use new names on subsequent runs. The [plugin launcher](../plugins/nexus-factory-kit/scripts/factory.mjs) accepts the same commands after `remix`. For example `node plugins/nexus-factory-kit/scripts/factory.mjs remix inspect part-panel`. The original portable, API, CLI, HTTP and MCP commands stay available. This additive SDK is also importable as `@luminarylabs/nexusfactory-kits/remix`.

```js
import {duplicate, edit, forkPart, replacePart, validate} from '@luminarylabs/nexusfactory-kits/remix'
const original = duplicate('everyday-cutting-board')
const local = forkPart(original, original.design.forms.indexOf('panel'))
const changed = replacePart(local, 0, 'frame@100,20,90')
const next = edit(changed, {params: {...changed.studio.defaults.params, finish: 3}})
const {proof, run} = await validate(next)
console.log(proof, (await run.export('glb')).fileName)
```

For a stored copy use `verify(parseJSON(text))`. `duplicate(doc)` retains the parent ID, version and digest. `inspect(doc)` reports active construction, defaults and pins. `execute(doc, {params,seed})` previews an isolated variation. `original(doc)` runs the registered source defaults. `differences(doc)` compares settings and ordered forms. `recompile(original,edited)` accepts changes to the displayed title, inputs and fitted forms. It recompiles steps and locks. Never execute a module path from a document.

## What can change

| Source | Editable surface | Execution |
| --- | --- | --- |
| 1,000 everyday and 20 shared producers | Dimensions, profile, palette and ordered components | The trusted shape grammar compiles a private Engine producer. Its GLB embeds the copy ID. |
| 49 native providers | Seed and exposed parameters | The Engine parent calls the registered provider. Original output IDs and native export formats are preserved. |
| 108 workflows | Seed and JSON input parameters | The wrapper invokes the locked workflow and returns its structured result. Triceratops needs local Node. |

The 0.4 library lives in [remix/](../remix/) beside the released provider closure. A document uses `kind: producer` with a `studio` section tagged `nexusfactory.remix/1`. Use this release of Kits and its pinned Engine peer to open it. Private component definitions travel in `children`. Existing shared forms resolve to registered documents. A private fork assigns its own ID to matching uses of the selected shape in this copy. Changing another copy cannot rewrite it. Steps accept the existing [placement grammar](portable.md#ownership-and-construction). The editor caps designs at 32 steps. The dining chair's original seat includes four legs. Changing the support splits it into fitted support and seat steps.

## Review and adoption

Local validation verifies source and child locks, performs two same-runtime generations, compares exact artifact and receipt digests, and checks an export. The [audit](../scripts/audit-remix.mjs) also reopens every GLB with an independent reader. Review files use a portable comparison of exported GLB buffers, topology, node transforms and materials. Floating-point attributes smaller than 1e-10 in magnitude normalize to zero in the comparison copy. Provider-specific extras and intermediate hashes stay outside this cross-runtime comparison. Image and workflow review checks cover PNG bytes or the JSON product. Orbital positions use nine decimal places only in the review comparison to accommodate browser and Node trigonometric rounding. The original artifacts and proofs stay intact.

1. Prepare the review file and inspect the actual output and limitations. Only submit a file whose contents you want to share. The review link opens an issue draft. Attach the file and submit it manually.
2. In a trusted checkout, replay with `check-review`. Reject any mismatched pin or evidence. Review the intended improvement and relevant consumers. Technical replay does not assess fit or art.
3. For adoption create a new registered source ID or a new compatible revision through the [existing qualification and review process](unified.md#author-and-review). Keep the previous snapshot. Private components must gain their own reviewed source or be compiled to the equivalent approved forms. The unchanged nine-stage policy controls production. A draft cannot promote itself.
4. After curation, maintainers may append a record to [curation.js](../remix/curation.js) with the submitted document's `id`, `version`, `revision`, the published `adopted` ID, `adoptedVersion` and exact lifecycle evidence digest. Studio verifies the match before crediting the creator's saved revision. Imported JSON alone grants no curation.

Run `npm run validate` and `npm run remix:audit` before release. For rollback use Kits `ba7aa0464b0ba16e7f4049b697b6cfd329ca72dd` with Studio `f908e7aba5923c99c2eac4c6d1be8a8565d0850f`. Retain all local storage and factory backups for re-upgrade. Earlier clients can read existing recipes and have no editor for personal factories.
