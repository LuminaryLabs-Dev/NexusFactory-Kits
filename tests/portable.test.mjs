import test from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import {
  library,
  documents,
  expand,
  impact,
  stages,
  checkGraph,
  openPortable,
  portableKit,
  promote,
  brief,
  compileDocument,
} from "../src/portable/index.js";
import { kits, domains } from "../src/catalog.js";
import { families } from "../src/portable/inventory.js";
import { recordFor } from "../src/portable/records.js";
import { proofs } from "../src/portable/proofs.js";
import { decisions } from "../src/portable/decisions.js";
import { invoke } from "../src/api/index.js";
import {
  compileCampaign,
  CAMPAIGN_SCHEMA,
} from "../src/production/campaign.js";

const panel = library.get("part-panel");
const chair = library.get("everyday-dining-chair");
const owned = [...library.values()]
  .map((k) => k.manifest)
  .filter((m) => m.metadata.collection !== "Extensions");
test("one registry retains legacy registrations and exact family quotas", () => {
  assert.equal(domains.length, 45);
  assert.equal(kits.filter((m) => !m.lifecycle).length, 49);
  assert.equal(new Set(kits.map((x) => x.id)).size, kits.length);
  const objects = owned.filter((m) => !m.metadata.helper);
  assert.equal(owned.length - objects.length, 20);
  assert.equal(objects.length, 1000);
  assert.equal(families.length, 25);
  assert.equal(new Set(objects.map((x) => x.metadata.collection)).size, 5);
  const forms = new Set(
    objects.map((x) => [...documents.get(x.id).design.forms].sort().join(" ")),
  );
  assert.equal(forms.size, 1000);
  for (const [collection, family, quota] of families) {
    const list = objects.filter(
      (x) =>
        x.metadata.family === family && x.metadata.collection === collection,
    );
    assert.equal(list.length, quota, family);
  }
});
test("each release is tied to three distinct GLBs, matching proofs and its review sheet", async () => {
  const views = new Map();
  for (const m of owned) {
    const proof = proofs[m.id],
      review = decisions[m.id];
    const record = recordFor(m);
    assert.ok(record, m.id);
    assert.equal(record.evidence.fingerprint, m.contentFingerprint, m.id);
    assert.equal(new Set(record.evidence.configurations).size, 3, m.id);
    if (m.version === "1.0.0")
      assert.equal(proof[0], m.contentFingerprint, m.id);
    assert.equal(new Set(proof.slice(3)).size, 3, m.id);
    assert.equal(review.digest, proof[2], m.id);
    assert.equal(review.decision, "accept", m.id);
    assert.ok(
      ["curated", "deprecated", "archived"].includes(m.lifecycle.stage),
      m.id,
    );
    const [file, digest] = review.views.split("#sha256:");
    if (!views.has(file))
      views.set(
        file,
        createHash("sha256")
          .update(await readFile(new URL("../" + file, import.meta.url)))
          .digest("hex"),
      );
    assert.equal(digest, views.get(file), m.id);
  }
  assert.equal(views.size, 26);
});
test("stages require matching proof and preserve implementation identity", async () => {
  const m = panel.manifest,
    doc = panel.services.document(),
    e = recordFor(m).evidence;
  const candidate = portableKit(doc);
  assert.equal(m.contentFingerprint, candidate.manifest.contentFingerprint);
  assert.equal(recordFor({ ...m, contentFingerprint: "stale" }), null);
  await assert.rejects(candidate.services.generate({}), /scaffolded/);
  const draft = promote(m, null, "scaffolded", e);
  assert.throws(() => promote(m, draft, "functional", e), /skip/);
  assert.throws(
    () => promote(m, draft, "prototyped", { ...e, version: "1.0.1" }),
    /Stale/,
  );
  assert.throws(
    () =>
      expand(m, {
        stage: "validated",
        evidence: { ...e, configurations: Array(3).fill("0".repeat(64)) },
      }),
    /Three/,
  );
  assert.throws(
    () => expand(m, { stage: "curated", evidence: { ...e, decision: "hold" } }),
    /accepted/,
  );
  const proof = expand(m, { stage: "validated", evidence: e });
  const preview = portableKit(doc, [], proof);
  await assert.rejects(
    preview.services.generate({ production: true }),
    /curated/,
  );
  const req = { seed: "same-source" };
  assert.equal(
    (await panel.services.generate(req)).deterministicHash,
    (await preview.services.generate(req)).deterministicHash,
  );
  const archive = expand(m, {
    stage: "archived",
    evidence: {
      ...e,
      replacement: "part-panel@2.0.0",
      migration: "Recheck upstream sizing",
      archive: "pinned checkout",
    },
  });
  assert.deepEqual(
    archive.history.map((h) => h.stage),
    stages,
  );
  await assert.rejects(
    portableKit(doc, [], archive).services.generate(),
    /archived/,
  );
});
test("two parents resolve the locked Panel producer and fail closed on missing pins", async () => {
  const affected = impact(owned, "part-panel");
  for (const id of ["everyday-knife-block", "everyday-cutting-board"]) {
    assert.ok(affected.includes(id));
    const k = library.get(id),
      children = k.services.dependencies(),
      doc = k.services.document();
    await assert.rejects(openPortable(doc, []), /part-panel/);
    const stale = structuredClone(children);
    stale[0].version = "2.0.0";
    await assert.rejects(openPortable(doc, stale), /stale/);
    const session = await openPortable(doc, children, true);
    const sample = await session.produce({
      state: { params: { profile: 1 }, seed: id, parts: [] },
    });
    assert.ok(sample.outputs.state.parts.length >= 2);
    assert.equal(
      (await session.reproduce(sample.receipt)).receipt.digest,
      sample.receipt.digest,
    );
  }
});
test("graph rejects missing producers, cycles and premature production dependencies", () => {
  const n = (id, children, stage = "curated") => ({
    id,
    lifecycle: { stage },
    metadata: { dependencies: children },
  });
  assert.throws(() => checkGraph([n("a", ["b"])]), /Missing producer b/);
  assert.throws(() => checkGraph([n("a", ["b"]), n("b", ["a"])]), /cycle/);
  assert.throws(
    () => checkGraph([n("a", ["b"]), n("b", [], "validated")]),
    /Unqualified/,
  );
  assert.deepEqual(impact([n("a", ["b"]), n("b", ["c"]), n("c", [])], "c"), [
    "b",
    "a",
  ]);
});
test("saved JavaScript recipes reproduce pinned producers and reject unsupported inputs", async () => {
  const request = {
    kitId: chair.manifest.id,
    kitVersion: chair.manifest.version,
    seed: "seat",
    params: { height: 86, profile: 3 },
    production: true,
  };
  const first = await invoke("generate", request);
  assert.ok(first.valid);
  assert.equal(first.artifact.metadata.asset_id, request.kitId);
  const saved = await invoke("register", { request, digest: first.digest });
  assert.equal(
    (await invoke("generate", { recipeId: saved.id })).digest,
    first.digest,
  );
  await assert.rejects(
    invoke("generate", { ...request, kitVersion: "9.0.0" }),
    /Incompatible/,
  );
  for (const params of [
    { profile: 4 },
    { unknown: 1 },
    { width: 0 },
    { finish: "1" },
  ])
    await assert.rejects(chair.services.generate({ params }), /parameter/);
  const glb = await invoke("export", { request, format: "glb" });
  assert.equal(Buffer.from(glb).toString("ascii", 0, 4), "glTF");
});
test("draft, malformed and altered contracts never enter production", async () => {
  const document = compileDocument(
    brief("New-widget 20 25 10 cylinder knob", "Custom", "Extensions", "0.1.0"),
  );
  const kit = portableKit(document);
  const recipe = {
    seed: "repro",
    schemaVersion: CAMPAIGN_SCHEMA,
    jobs: [{ id: "a", kitId: document.id, count: 1, format: "glb" }],
  };
  assert.throws(
    () =>
      compileCampaign(
        { kits: [kit.manifest], capabilityGraph: { valid: true } },
        recipe,
      ),
    /curated/,
  );
  assert.throws(() => brief("Bad 1 1 1 arbitrary"), /Unknown component/);
  assert.throws(() => brief("Bad 1 1 1 panel@0,6,8"), /dimensions/);
  const changed = structuredClone(document);
  changed.steps[0].use = "unknown";
  await assert.rejects(openPortable(changed), /lock mismatch/);
  const altered = structuredClone(document);
  altered.lock.engine = "other";
  await assert.rejects(openPortable(altered), /lock mismatch/);
});
test("a newer release cannot inherit a pin or evict the original", async () => {
  const doc = panel.services.document();
  const next = compileDocument({ ...doc.design, version: "1.1.0" });
  assert.notEqual(next.fingerprint, doc.fingerprint);
  assert.equal(portableKit(next).manifest.lifecycle.stage, "scaffolded");
  assert.throws(
    () =>
      portableKit(next, [], expand(panel.manifest, recordFor(panel.manifest))),
    /Stale/,
  );
  const copy = await openPortable(JSON.parse(JSON.stringify(doc)));
  const sample = await copy.produce({
    state: { params: { profile: 2 }, seed: doc.id, parts: [] },
  });
  assert.equal(sample.receipt.digest, proofs[doc.id][1]);
});
