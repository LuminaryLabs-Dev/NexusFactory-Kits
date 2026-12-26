// Run after portable pack all. Resolve the peer from the chosen Kits installation.
import { readdir, readFile } from "node:fs/promises";
import { resolve, join } from "node:path";
import { pathToFileURL } from "node:url";
import { strict as assert } from "node:assert";
import { catalog } from "../src/unified/index.js";
if (!process.argv[2])
  throw Error("Provide the trusted directory produced by portable pack all");
const dir = resolve(process.argv[2]);
for (const m of catalog) {
  const path = join(dir, m.id, m.version);
  const files = await readdir(path);
  for (const name of [
    "factory.nexus",
    "manifest.json",
    "dependencies.json",
    "lock.json",
    "lifecycle.json",
    "examples.json",
    "index.js",
    "test.mjs",
    "README.md",
    "CHANGELOG.md",
  ])
    assert.ok(files.includes(name), m.id + "/" + name);
  const doc = JSON.parse(await readFile(join(path, "factory.nexus")));
  assert.equal(doc.id, m.id);
  assert.equal(doc.version, m.version);
  await import(pathToFileURL(join(path, "test.mjs")).href);
}
console.log("Replayed", catalog.length, "producer packages");
