import { readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { strict as assert } from "node:assert";
import { createHash } from "node:crypto";
import { library } from "../src/portable/library.js";
const out = process.argv[2];
if (!out) throw Error("Supply directory from portable:qualify");
const sha = (input) => createHash("sha256").update(input).digest("hex");
const rows = {};
for (const [id, { manifest: m }] of library) {
  if (m.metadata.collection === "Extensions") continue;
  const data = await readFile(resolve(out, id + ".json"));
  const proof = JSON.parse(data);
  assert.equal(proof.id, id);
  assert.equal(proof.version, m.version);
  assert.equal(proof.fingerprint, m.contentFingerprint);
  assert.equal(proof.contract, m.metadata.producer);
  assert.deepEqual(
    proof.configurations.map((c) => c.profile),
    [2, 1, 3],
  );
  assert.equal(new Set(proof.configurations.map((c) => c.geometry)).size, 3);
  for (const { glb, profile, receipt } of proof.configurations) {
    assert.equal(receipt.kitId, id);
    assert.equal(receipt.manifestFingerprint, m.contentFingerprint);
    assert.equal(receipt.params.profile, profile);
    assert.equal(
      sha(await readFile(resolve(out, id + "-" + profile + ".glb"))),
      glb,
    );
  }
  rows[id] = [
    m.contentFingerprint,
    proof.example,
    sha(data),
    ...proof.configurations.map((c) => c.glb),
  ];
}
const file = new URL("../src/portable/proofs.js", import.meta.url);
const content =
  "// ID -> manifest fingerprint, Engine sample, evidence digest, default/minimum/maximum GLB SHA-256\nexport const proofs = {\n" +
  Object.entries(rows)
    .map(([k, v]) => JSON.stringify(k) + ":" + JSON.stringify(v))
    .join(",\n") +
  "\n}\n";
if (process.argv.includes("--write")) await writeFile(file, content);
else assert.ok((await readFile(file, "utf8")) === content, "Proof mismatch");
console.log(Object.keys(rows).length, "technical proofs verified");
