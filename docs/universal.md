# NexusFactory for agents

Use Node 20+ from the Kits root. No model or network service is required. Studio's Factory Lab imports the same ES modules. The generator catalog remains owned by src/catalog.js. The separate discovery view joins those manifests, 63 executable operators, three recipes and the Pass 01 planning snapshot. Work IDs are proposals with acceptance criteria. Their source locations refer to NexusFactory-3D.zip.

## Run a recipe

```js
import {invoke} from '@luminarylabs/nexusfactory-kits/api'
const request = {goal:'Generate a medieval coastal settlement',seed:4201,years:100,offsets:{'house-1':0.35}}
const failed = await invoke('simulate',request)
const fixed = await invoke('repair',request)
const proof = {request:fixed.request,digest:fixed.digest}
const record = await invoke('register',proof)
const replay = await invoke('validate',{recipeId:record.id})
const model = await invoke('export',{request:fixed.request,format:'glb'})
```

This example is a simplified stock, demand and trade simulation. One house represents roughly ten people. Each plot fronts the same quay. Joint tests measure corresponding wall and roof samples in world units. The route tree checks connectivity between frontage points. These checks do not establish construction suitability, detailed historical accuracy or watertight meshes. The scene regenerates deterministically, so unchanged houses keep their geometry.

## Transports

- CLI accepts a command and inline JSON or piped stdin. Set NEXUS_FACTORY_HOME for local recipe records. By default the CLI writes to .nexusfactory in the current directory.
- For an MCP client configure command `node` and args `["/absolute/path/to/NexusFactory-Kits/scripts/factory.mjs","mcp"]`. The stdio server exposes ten tools with the same JSON inputs. Protocol messages use one JSON line per message.
- Start the local JSON service with `node scripts/factory.mjs serve 4180`. POST application/json to `http://127.0.0.1:4180/invoke` from a trusted local process. Browser origins are rejected. Keep it on loopback.
- JavaScript returns GLB as a Uint8Array. Other transports wrap GLB as base64. SDK registration is in-memory by default. Pass a Map to createFactory({library}) to share records. Studio keeps versioned recipes in browser storage.

```sh
node scripts/factory.mjs observe '{}'
node scripts/factory.mjs discover '{"query":"surface","status":"planned"}'
node scripts/factory.mjs decompose '{"ids":["b-fit"]}'
node scripts/factory.mjs compose '{"goal":"mean and median","data":{"values":[5,8,17]}}'
node scripts/factory.mjs generate '{"operator":"prim-xy","data":{"points":[[0,0],[4,0],[0,3]]}}'
node scripts/factory.mjs simulate '{"goal":"maze","seed":19}'
node scripts/factory.mjs generate '{"kitId":"factory-object-foliage-tree","seed":42,"params":{"height":5}}'
curl -H 'Content-Type: application/json' -d '{"command":"generate","input":{"goal":"median","data":{"values":[4,8,10]}}}' http://127.0.0.1:4180/invoke
```

## Build, verify and reuse

Use observe for names and discover for details. Compose returns required inputs, selected operators and alternatives for mathematical outputs. Use explicit outputs and limits for objective checks. Natural-language matching is bounded and can recognize only part of a sentence. Inspect the plan before relying on it. Supply a kitId to address a generator unambiguously. For individual operators use operator and data. For a seeded Mini operator use an optional compatible goal.

Compose pipelines from up to 32 nodes with unique IDs. Links target data, input or params and read a prior node's output by field path. The engine resolves dependency order and rejects cycles and failed prerequisites.

```json
{"nodes":[
 {"id":"change","request":{"outputs":["deltas"],"data":{"values":[5,9,16,26]}}},
 {"id":"summary","request":{"outputs":["mean"]},"links":{"data.values":"change.product.deltas"}}
]}
```

Simulate and generate execute the same deterministic recipe. Validate replays a request and optionally compares its digest. Repair increases search budgets or adjusts supported joints. For rim-fit provide input.rim and input.target as corresponding XYZ loops plus tolerance. Repair snaps those samples to the target. Plane-contact accepts input.point, origin and normal. Generator translations map existing mesh IDs to XYZ offsets. Edits operate at the resolution exposed by each generator. They cannot isolate a vein merged into a larger mesh.

Register takes a passing request and matching digest. It stores data only. The recipe ID changes with the request or result. Export returns the full result and a spine record for Nex consumers. A Blender user can import the GLB directly. Studio passes compatible artifacts to its existing NexusEngine host. No external agent files are automatically rewritten.

For missing domains use decompose with a goal or explicit IDs. Treat returned tasks as isolated development work. Implement and test candidate code outside the shared registry. Promotion requires a separately authorized source review and registry build. The API never evaluates submitted source. Numeric and geometric checks only cover the stated fixtures. Use npm run validate to rerun the suite.

## Verified file replay

Factory Lab exports nexusfactory.recipe/1. Keep the original JSON. Call
invoke("validate", doc) on that complete object and require both valid and
verified for a bound replay. The provenance array records the ordered catalog
identities (id, version, contentFingerprint). Registration version 1 describes
the record. Generator versions come from the catalog. Old recipes and raw
requests without provenance can generate but cannot attest historical identity.
Use Library to open the recipe. Artifact JSON, screenshots and binary GLB are
separate outputs. Save an edit as a new version.

Keep the exact source revision, dependency locks and runtime with the receipt.
A fingerprint covers the manifest only. Different JS math implementations can
produce tiny floating-point changes. An original digest mismatch blocks replay.
Tree 0.2.0 keeps its original generated artifact. Its GLB transfer corrects
inward tube walls and recalculates normals for editable mesh import.
