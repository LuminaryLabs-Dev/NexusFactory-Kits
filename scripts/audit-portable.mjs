// Conservative attachment screen. An overlap of envelopes cannot establish a
// watertight union, surface contact, mechanical clearance or collision safety.
import { strict as assert } from "node:assert";
import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { createHash } from "node:crypto";
import { NodeIO } from "@gltf-transform/core";
import { library } from "../src/portable/index.js";
import { proofs } from "../src/portable/proofs.js";
const dir = process.argv[2];
if (!dir) throw Error("Supply the qualification directory");
const io = new NodeIO(),
  groups = new Map(),
  count = new Map(),
  flagged = [];
const normalise = (x) => Math.round(x * 1000) / 1000;
function attached(boxes) {
  const span = (a, b) => Math.max(...a.map((v, k) => v - b[k]));
  const seen = new Set([0]);
  for (const i of seen)
    for (let j = 0; j < boxes.length; j++) {
      if (seen.has(j)) continue;
      const a = boxes[i],
        b = boxes[j];
      if (Math.max(span(a.lo, b.hi), span(b.lo, a.hi)) < 0.0005) seen.add(j);
    }
  return seen.size === boxes.length;
}
function similar(id, boxes) {
  const shape = boxes
    .map((b) => [b.type, ...b.lo.map(normalise), ...b.hi.map(normalise)])
    .sort((a, b) => {
      if (a[0] !== b[0]) return a[0] < b[0] ? -1 : 1;
      for (let i = 1; i < a.length; i++) if (a[i] !== b[i]) return a[i] - b[i];
      return 0;
    });
  const key = shape.map((b) => b[0]).join(" "),
    peers = groups.get(key) ?? [];
  const coords = shape.flatMap((b) => b.slice(1));
  for (const [other, c] of peers)
    if (coords.every((v, i) => Math.abs(v - c[i]) <= 0.05))
      flagged.push([id, other]);
  peers.push([id, coords]);
  groups.set(key, peers);
}
let glbs = 0,
  objects = 0;
for (const [id, { manifest: m }] of library) {
  if (m.metadata.collection === "Extensions") continue;
  const helper = m.metadata.helper;
  if (!helper) {
    count.set(m.metadata.family, 1 + (count.get(m.metadata.family) ?? 0));
    objects++;
  }
  for (const [i, profile] of [2, 1, 3].entries()) {
    const bytes = await readFile(resolve(dir, id + "-" + profile + ".glb"));
    assert.equal(
      createHash("sha256").update(bytes).digest("hex"),
      proofs[id][3 + i],
      id,
    );
    const root = (await io.readBinary(bytes)).getRoot();
    const meta = root.listScenes()[0].listChildren()[0].getExtras();
    assert.equal(meta.asset_id, id);
    assert.equal(meta.source.version, m.version);
    const p = meta.receipt.inputs.state.params;
    assert.equal(p.profile, profile);
    const size = [p.width, p.height, p.depth].map((n) => n / 100);
    const boxes = root.listMeshes().map((mesh) => {
      const positions = mesh.listPrimitives()[0].getAttribute("POSITION");
      const norm = (n, i) => n / size[i];
      return {
        type: mesh.getName().split("-")[0],
        lo: positions.getMin([]).map(norm),
        hi: positions.getMax([]).map(norm),
      };
    });
    if (!helper && id !== "everyday-knee-pads")
      assert.ok(
        attached(boxes),
        "Separated part envelopes " + id + " profile " + profile,
      );
    if (!helper && profile === 2) similar(id, boxes);
    glbs++;
  }
}
console.log(
  JSON.stringify(
    { objects, glbs, byFamily: Object.fromEntries(count), similar: flagged },
    null,
    2,
  ),
);
assert.equal(glbs, 3060);
assert.equal(objects, 1000);
assert.deepEqual(flagged, [], "Inspect close matches before accepting");
