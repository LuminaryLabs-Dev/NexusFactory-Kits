import { load, doc, produce } from "./index.js";
import { strict as assert } from "node:assert";
const proof = (await load("lifecycle.json")).history.at(-1).evidence;
for (const [i, r] of (await load("examples.json")).entries()) {
  const out = await produce(r);
  assert.equal(out.receipt.digest, proof.receipts[i]);
}
console.log(doc.id, doc.version, "replayed");
