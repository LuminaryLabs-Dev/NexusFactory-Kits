import { readFile } from "node:fs/promises";
import { strict as assert } from "node:assert";
import {
  executeDocument,
  getDocument,
  getHistoryFor,
  source,
} from "@luminarylabs/nexusfactory-kits/unified";
export const load = async (path) =>
  JSON.parse(await readFile(new URL(path, import.meta.url)));
export const doc = await load("factory.nexus");
assert.deepEqual(doc, getDocument(doc.id));
assert.deepEqual(doc.lock, await load("lock.json"));
assert.deepEqual(
  await load("manifest.json"),
  JSON.parse(JSON.stringify(source(doc.id))),
);
assert.deepEqual(await load("lifecycle.json"), getHistoryFor(doc.id));
const dependencies = await load("dependencies.json"),
  required = new Set(doc.lock.dependencies.map((r) => r.id));
for (const key of required) {
  const d = getDocument(key);
  assert.deepEqual(
    dependencies.find((x) => x.id === key),
    d,
  );
  for (const child of d.lock.dependencies) required.add(child.id);
}
assert.equal(dependencies.length, required.size);
export const produce = (request) => executeDocument(doc, request);
