import test from "node:test";
import assert from "node:assert/strict";
import { createFactory } from "../src/api/index.js";
import { kits } from "../src/catalog.js";
import { createRegistry } from "../src/registry/registry.js";

const request = { kitId: "factory-object-foliage-tree", seed: 42, params: { maturity: 0.72 } };
const fresh = createFactory();
const doc = JSON.parse(JSON.stringify(await fresh("export", { request })));

test("version-bound replay in a new factory reproduces the original mesh and GLB", async () => {
  const f = createFactory();
  assert.equal(doc.provenance[0].version, "0.2.0");
  assert.equal(doc.provenance[0].contentFingerprint, kits.find(k => k.id === request.kitId).contentFingerprint);
  assert.equal((await f("validate", doc)).verified, true);
  const replay = await f("generate", doc);
  assert.deepEqual(replay.artifact, doc.result.artifact);
  assert.deepEqual(replay.artifact.params, {maturity:0.72, gravityPull:0.28, upwardGrowth:0.72, branchSeparation:0.6, branchSpread:0.62, branchDensity:0.58, leaderDominance:0.48, foliageDensity:0.72});
  const glb = await f("export", { ...doc, format:"glb" });
  assert.deepEqual(glb, await fresh("export", { request, format:"glb" }));
  // Check directed edges of the actual transfer, including trunk and tip caps.
  const buf = Buffer.from(glb);
  const end = 20 + buf.readUInt32LE(12);
  const model = JSON.parse(buf.toString("utf8",20,end));
  for (const mesh of model.meshes) {
    const acc = model.accessors[mesh.primitives[0].indices];
    const view = model.bufferViews[acc.bufferView];
    const ids = new Uint16Array(glb.buffer,glb.byteOffset+end+8+view.byteOffset,acc.count);
    const seen = new Set();
    for (let i = 0; i < ids.length; ++i) {
      const edge = ids[i] + ":" + ids[i%3===2 ? i-2 : i+1];
      assert(!seen.has(edge), "conflicting winding " + edge);
      seen.add(edge);
    }
  }
});
for (const [name, corrupt] of Object.entries({
  unknown: d => d.request.kitId = "missing",
  version: d => d.provenance[0].version = "0.0.0",
  fingerprint: d => d.provenance[0].contentFingerprint = "bad",
  seed: d => d.request.seed++,
  params: d => d.request.params.maturity = 0.8,
  digest: d => d.digest = "bad",
  schema: d => d.schema = "wrong",
  removed: d => delete d.result,
  altered: d => d.result.artifact.meshes[0].positions[0]++,
})) test("reject " + name, async () => {
  const bad = structuredClone(doc);
  corrupt(bad);
  await assert.rejects(fresh("validate",bad));
});
test("save edits independently and preserve original identity", async () => {
  const f = createFactory();
  const old = await f("register",doc);
  assert.deepEqual(old.artifactProof.params, doc.result.artifact.params);
  await assert.rejects(f("validate", { ...old, artifactProof: { hash: "incorrect" } }));
  const edit = await f("export",{request:{...request,params:{maturity:0.8}}});
  const changed = await f("register",edit);
  assert.notEqual(old.id,changed.id);
  assert.equal((await f("generate",{recipeId:old.id})).digest,doc.digest);
  await assert.rejects(f("validate",{...old,id:"wrong"}));
  const {provenance,...legacy} = doc;
  assert.equal((await f("validate",legacy)).verified,false);
  assert.equal((await f("validate",{request})).verified,false);
});
test("dependency graph reports missing wood provider", async () => {
  const { domains } = await import("../src/catalog.js");
  const graph = createRegistry({ domains: domains.filter(d=>!d.provides.includes("tree:wood")), kits }).snapshot().capabilityGraph;
  assert(!graph.valid);
  assert.match(JSON.stringify(graph.missing),/tree:wood/);
});
