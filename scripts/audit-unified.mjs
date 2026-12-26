// This is a release inventory, not another source of truth.
import { readFile, writeFile } from "node:fs/promises";
import { strict as assert } from "node:assert";
import {
  catalog,
  getDocument,
  getHistoryFor,
  executeDocument,
  experiences,
} from "../src/unified/index.js";
import { fixtureIds } from "../src/kestrel/fixtures.js";
import { suppliers } from "../src/atlas.js";
import { capabilities } from "../src/producers.js";
import { invoke } from "../src/api/index.js";
const registry = JSON.parse(await readFile("registry.json"));
const items = await invoke("discover");
assert.equal(new Set(items.map((x) => x.id)).size, items.length);
const register = new Map(
  [...registry.kits, ...registry.recipes].map((m) => [m.id, m.producer ?? m]),
);
assert.equal(register.size, catalog.length);
const audit = {
  registry: registry.integrity,
  owner: "LuminaryLabs",
  consumers: ["Studio", "SDK", "CLI", "MCP", "Codex"],
  editors: experiences,
  selectors: {
    "xr-fixture": fixtureIds,
    "atlas-design": suppliers.map((x) => x.id),
  },
  aliases: {
    production: capabilities.map((x) => x.id),
    environments: "factory-environment-*",
    kestrel: "factory-object-vehicle-kestrel-*",
  },
  counts: {},
  producers: [],
};
for (const m of catalog) {
  const doc = getDocument(m.id),
    release = getHistoryFor(m.id),
    api = items.find((x) => x.id === m.id);
  const r = register.get(m.id);
  assert.equal(r.version, doc.version, m.id);
  assert.equal(api.version, doc.version, m.id);
  assert.equal(api.stage, release.stage, m.id);
  assert.equal(r.contentFingerprint, m.contentFingerprint, m.id);
  assert.equal(r.lifecycle.stage, release.stage, m.id);
  const group =
    m.provider === "native"
      ? "converted generator"
      : m.provider === "operator"
        ? "registered operation"
        : m.provider === "part"
          ? "shared pattern"
          : m.provider
            ? "specialist recipe"
            : m.metadata.helper
              ? "shared producer"
              : "portable object";
  const file = "factories/" + m.id + "/" + m.version + "/factory.nexus";
  assert.deepEqual(JSON.parse(await readFile(file)), doc);
  audit.counts[group] = (audit.counts[group] ?? 0) + 1;
  audit.producers.push([
    m.id,
    m.version,
    group,
    m.displayName,
    m.editor?.category ?? m.editor,
    m.dependencies ?? m.metadata?.dependencies,
    r.lifecycle.evidence,
  ]);
}
for (const id of fixtureIds) {
  const { product } = await executeDocument(getDocument("xr-fixture"), {
    seed: "47",
    params: { id, value: 0.25 },
  });
  assert.equal(product.id, id);
  assert.ok(product.interaction, id);
}
for (const design of suppliers.keys()) {
  const { product } = await executeDocument(getDocument("atlas-design"), {
    params: { design, age: 1 },
  });
  assert.ok(product.parts.length > 0, String(design));
}
const snapshot = JSON.stringify(audit, null, 1) + "\n";
if (process.argv.includes("--save"))
  await writeFile("evidence/0.3.0/inventory.json", snapshot);
else
  assert.equal(
    await readFile("evidence/0.3.0/inventory.json", "utf8"),
    snapshot,
  );
console.log(
  audit.counts,
  fixtureIds.length,
  "fixture variants",
  suppliers.length,
  "atlas variants",
  audit.producers.length,
  "unique producers",
);
