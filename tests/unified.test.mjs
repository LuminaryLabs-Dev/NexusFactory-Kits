import { test } from "node:test";
import assert from "node:assert/strict";
import {
  catalog,
  source,
  getDocument,
  getHistoryFor,
  executeDocument,
  assembleParts,
  experiences,
} from "../src/unified/index.js";
import { documents } from "../src/portable/library.js";
import { component, layout } from "../src/portable/components.js";
import { invoke } from "../src/api/index.js";
test("one active identity and evidence per released producer", async () => {
  const found = await invoke("discover");
  const ids = new Set(catalog.map((m) => m.id));
  assert.equal(ids.size, catalog.length);
  assert.equal(Object.keys(experiences).length, 8);
  for (const m of catalog) {
    const entry = found.find((x) => x.id === m.id);
    assert.equal(entry?.version, m.version, m.id);
    assert.equal(entry.stage, m.lifecycle.stage, m.id);
    if (m.lifecycle.stage === "curated")
      assert.ok(
        getHistoryFor(m.id).history.at(-1).evidence.decision === "accept",
        m.id,
      );
    for (const dep of getDocument(m.id).lock.dependencies)
      assert.ok(ids.has(dep.id), dep.id);
  }
});
test("all released everyday component lists reconstruct without shifting fitted parts", async () => {
  let n = 0;
  for (const [id, doc] of documents) {
    if (!id.startsWith("everyday-")) continue;
    const original = layout(2);
    for (const f of doc.design.forms) component(f, original);
    const alternate = await assembleParts(doc.design.forms, 2);
    assert.deepEqual(alternate.parts, original.parts, id);
    n++;
  }
  assert.ok(n >= 1000);
});
test("production, parent replay, altered documents and pinned versions", async () => {
  for (const id of [
    "everyday-dining-chair",
    "environment-layout",
    "component-assembly",
  ]) {
    const doc = getDocument(id),
      request = { seed: "42", production: true, kitVersion: doc.version };
    const a = await executeDocument(doc, request),
      b = await executeDocument(doc, request);
    assert.ok(a.receipt);
    assert.deepEqual(a.receipt, b.receipt);
    await assert.rejects(
      executeDocument(doc, { ...request, kitVersion: "99.0.0" }),
      /version/,
    );
    await assert.rejects(
      executeDocument({ ...doc, steps: [] }, request),
      /lock|altered/i,
    );
  }
  assert.throws(() => source("absent"), /Unknown/);
});

import { execFileSync } from "node:child_process";
test("plugin and MCP-compatible SDK agree on a production workflow", async () => {
  const args = { seed: "42", production: true };
  const cli = JSON.parse(
    execFileSync(
      process.execPath,
      [
        "plugins/nexus-factory-kit/scripts/factory.mjs",
        "run",
        "solar-system",
        JSON.stringify(args),
      ],
      { encoding: "utf8" },
    ),
  );
  const service = await invoke("generate", { kitId: "solar-system", ...args });
  assert.equal(cli.receipt.digest, service.receipt.digest);
});
