import { mkdir, writeFile, readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { strict as assert } from "node:assert";
import { createHash } from "node:crypto";
import { NodeIO } from "@gltf-transform/core";
import { library, documents, expand } from "../src/portable/library.js";
import { portableKit, openPortable } from "../src/portable/adapter.js";
import { produceVariants } from "../src/production/variants.js";
import { sha256 } from "../src/foundation/hash.js";
const io = new NodeIO();
export const waves = [1, 25, 100, 250, 500, 750, 1000];
function order() {
  const byFamily = new Map(),
    shared = [];
  for (const [id, k] of library) {
    const { helper, family } = k.manifest.metadata;
    if (k.manifest.metadata.collection === "Extensions") continue;
    if (helper) shared.push(id);
    else {
      if (!byFamily.has(family)) byFamily.set(family, []);
      byFamily.get(family).push(id);
    }
  }
  const rows = [...byFamily.values()];
  const result = [];
  while (rows.some((r) => r.length))
    for (const r of rows) if (r.length) result.push(r.shift());
  return { shared, result };
}
export async function qualify(id, out) {
  const draft = library.get(id);
  const m = draft.manifest,
    doc = documents.get(id),
    children = draft.services.dependencies();
  const session = await openPortable(doc, children);
  const parent = await openPortable(doc, children, true);
  const initial = { state: { params: { profile: 2 }, seed: id, parts: [] } };
  const sample = await session.produce(initial);
  assert.deepEqual((await parent.produce(initial)).outputs, sample.outputs);
  const evidence = {
    id,
    version: m.version,
    fingerprint: m.contentFingerprint,
    contract: doc.fingerprint,
    example: sample.receipt.digest,
  };
  const k = portableKit(
    doc,
    children,
    expand(m, { stage: "prototyped", evidence }),
  );
  const run = k.services.generate;
  await assert.rejects(run({ params: { profile: 4 } }), /profile/);
  await assert.rejects(run({ params: { alien: 1 } }), /alien/);
  const configurations = [];
  for (const [profile, bound] of [
    [2, "default"],
    [1, "minimum"],
    [3, "maximum"],
  ]) {
    const params = Object.fromEntries(
      m.parameterSchema.map((p) => [p.id, p[bound]]),
    );
    const holder = produceVariants(k, {
      seed: id,
      params,
      count: 1,
      format: "glb",
    });
    const { value: item } = await holder.next();
    assert.equal(item.status, "validated", item.error);
    const {
      artifact: a,
      receipt,
      export: { bytes },
    } = item;
    const b = await run({ seed: a.seed, params });
    assert.equal(a.deterministicHash, b.deterministicHash);
    assert.equal(
      a.metadata.receipt.digest,
      (await session.reproduce(a.metadata.receipt)).receipt.digest,
    );
    const size = ["width", "height", "depth"].map((key) => params[key] / 100);
    for (let i = 0; i < 3; i++) {
      assert.ok(Math.abs(a.bounds.size[i] - size[i]) < 1e-7);
      assert.ok(Math.abs(a.bounds.min[i] + (i === 1 ? 0 : size[i] / 2)) < 1e-7);
    }
    const root = (await io.readBinary(bytes)).getRoot();
    const info = root.listScenes()[0].listChildren()[0].getExtras();
    assert.equal(info.asset_id, id);
    assert.equal(info.source.version, m.version);
    assert.equal(info.producer, doc.fingerprint);
    assert.deepEqual(info.receipt.inputs.state.params, params);
    assert.equal(info.receipt.inputs.state.seed, a.seed);
    assert.equal(root.listMeshes().length, a.meshes.length);
    for (const [i, mesh] of root.listMeshes().entries()) {
      const primitive = mesh.listPrimitives()[0];
      assert.deepEqual(
        primitive.getAttribute("POSITION").getArray(),
        Float32Array.from(a.meshes[i].positions),
      );
      assert.deepEqual(
        Array.from(primitive.getIndices().getArray()),
        a.meshes[i].indices,
      );
      assert.equal(primitive.getMaterial().getName(), a.meshes[i].material);
    }
    const payload = JSON.parse(
      new TextDecoder().decode(
        bytes.subarray(
          20,
          20 + new DataView(bytes.buffer, bytes.byteOffset).getUint32(12, true),
        ),
      ),
    );
    assert.equal(payload.extras.deterministicHash, a.deterministicHash);
    const geometry = sha256(
      a.meshes.map((mesh) =>
        mesh.positions.map((x, i) => Math.round((x / size[i % 3]) * 1e6)),
      ),
    );
    const glb = createHash("sha256").update(bytes).digest("hex");
    configurations.push({ profile, glb, geometry, receipt });
    await writeFile(resolve(out, id + "-" + profile + ".glb"), bytes);
  }
  assert.equal(
    new Set(configurations.map((c) => c.geometry)).size,
    3,
    "Profile did not alter normalized geometry",
  );
  const proof = {
    id,
    version: m.version,
    fingerprint: m.contentFingerprint,
    contract: doc.fingerprint,
    example: sample.receipt.digest,
    configurations,
  };
  await writeFile(resolve(out, id + ".json"), JSON.stringify(proof) + "\n");
  return proof;
}
export async function audit(out, limit = 1000, resume = false) {
  if (!Number.isInteger(limit) || limit < 1 || limit > 1000)
    throw Error("Expected an object limit from 1 to 1000");
  await mkdir(out, { recursive: true });
  const { shared, result } = order();
  const failures = [],
    seen = new Map();
  for (const id of [...shared, ...result.slice(0, limit)]) {
    try {
      let proof;
      if (resume)
        try {
          const file = JSON.parse(
            await readFile(resolve(out, id + ".json"), "utf8"),
          );
          const m = library.get(id).manifest;
          assert.equal(file.id, id);
          assert.equal(file.version, m.version);
          assert.equal(file.contract, m.metadata.producer);
          assert.equal(file.fingerprint, m.contentFingerprint);
          assert.deepEqual(
            file.configurations.map((c) => c.profile),
            [2, 1, 3],
          );
          for (const { profile, glb, receipt } of file.configurations) {
            const data = await readFile(
              resolve(out, id + "-" + profile + ".glb"),
            );
            assert.equal(receipt.manifestFingerprint, m.contentFingerprint);
            assert.equal(receipt.kitId, id);
            assert.equal(receipt.params.profile, profile);
            assert.equal(createHash("sha256").update(data).digest("hex"), glb);
          }
          proof = file;
        } catch {}
      proof ??= await qualify(id, out);
      const g = id.startsWith("part-") ? id : proof.configurations[0].geometry;
      if (seen.has(g))
        throw Error("Same normalized geometry as " + seen.get(g));
      seen.set(g, id);
    } catch (e) {
      console.error(id, e.message.slice(0, 180));
      failures.push(id);
    }
    const i = result.indexOf(id) + 1;
    if (waves.includes(i))
      console.log("Checked", i, "objects,", failures.length, "failures");
  }
  console.log(
    "Passed",
    seen.size,
    "including",
    shared.length,
    "shared components",
  );
  if (failures.length) process.exitCode = 1;
}
if (process.argv[1] === new URL(import.meta.url).pathname)
  await audit(
    resolve(process.argv[2] ?? "out/qualification"),
    Number(process.argv[3] ?? 1000),
    process.argv.includes("--resume"),
  );
