import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { createHash } from "node:crypto";
import { strict as assert } from "node:assert";
import { NodeIO } from "@gltf-transform/core";
import { library } from "../src/portable/index.js";
export async function proof({ manifest: m, review: { evidence: ev } }, dir) {
  const id = m.id,
    io = new NodeIO();
  if (!dir) throw Error("Supply the qualification directory");
  const input = await readFile(join(dir, id + ".json"));
  const proof = JSON.parse(input);
  assert.equal(proof.id, id);
  assert.equal(proof.version, m.version);
  assert.equal(proof.contract, m.metadata.producer);
  assert.equal(
    ev.evidence,
    "sha256:" + createHash("sha256").update(input).digest("hex"),
  );
  assert.deepEqual(
    proof.configurations.map((c) => c.profile),
    [2, 1, 3],
  );
  assert.equal(new Set(proof.configurations.map((c) => c.geometry)).size, 3);
  assert.equal(proof.fingerprint, m.contentFingerprint);
  assert.deepEqual(
    proof.configurations.map((c) => c.glb),
    ev.configurations,
  );
  for (const c of proof.configurations) {
    assert.equal(c.receipt.kitId, id);
    assert.equal(c.receipt.manifestFingerprint, m.contentFingerprint);
    assert.equal(c.receipt.params.profile, c.profile);
    const bytes = await readFile(join(dir, id + "-" + c.profile + ".glb"));
    const extras = (await io.readBinary(bytes))
      .getRoot()
      .listScenes()[0]
      .listChildren()[0]
      .getExtras();
    assert.equal(extras.asset_id, id);
    assert.equal(extras.producer, m.metadata.producer);
    assert.equal(extras.source.version, m.version);
    const { seed, params } = c.receipt;
    const kit = library.get(id);
    const output = kit.services.export(
      await kit.services.generate({ seed, params }),
    );
    assert.equal(
      createHash("sha256").update(output.bytes).digest("hex"),
      c.glb,
    );
    assert.equal(c.glb, createHash("sha256").update(bytes).digest("hex"));
  }
}
