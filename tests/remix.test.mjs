import test from "node:test";
import assert from "node:assert/strict";
import { NodeIO } from "@gltf-transform/core";
import { kits, recipes } from "../src/catalog.js";
import { getDocument } from "../src/unified/index.js";
import {
  duplicate,
  verify,
  manifest,
  parseJSON,
  edit,
  seatSupport,
  replacePart,
  forkPart,
  execute,
  review,
  validate,
  inspect,
  recompile,
  checkReview,
  indexLibrary,
  contentKey,
  original,
} from "../remix/index.js";
const chair = "everyday-dining-chair";
test("discovery uses registry data, resolves queries and shows real consumers", () => {
  const index = indexLibrary([...kits, ...recipes]);
  assert.equal(index.entries.size, 1177);
  assert.equal(index.find("wooden dining chairs")[0].id, chair);
  assert.equal(index.find("", kits, "components").length, 1020);
  assert.ok(index.find("orrery").some((m) => m.id === "solar-system"));
  assert.ok(index.related(chair).includes("everyday-office-chair"));
  assert.ok(index.consumers("part-panel").includes("everyday-cutting-board"));
  for (const m of [...kits, ...recipes]) {
    const data = index.entries.get(m.id);
    assert.ok(data.description);
    assert.deepEqual(data.forms, getDocument(m.id).design?.forms ?? []);
  }
});
test("duplicating, customizing and nesting preserve the source and accepted lock", async () => {
  const before = getDocument(chair),
    a = duplicate(chair),
    b = duplicate(a),
    c = duplicate(chair);
  assert.notEqual(a.id, c.id);
  assert.equal(contentKey(a), contentKey(c));
  assert.equal(b.studio.parent.id, a.id);
  assert.equal(b.studio.parent.version, a.version);
  const d = edit(seatSupport(b, "Pedestal"), {
    params: { ...b.studio.defaults.params, width: 51, finish: 4 },
  });
  assert.equal(d.steps.length, 3);
  assert.deepEqual(b.design.forms, ["seat", "slatted:4"]);
  const { run } = await validate(verify(parseJSON(JSON.stringify(d))));
  const scene = await new NodeIO().readBinary((await run.export()).bytes);
  assert.ok(
    scene
      .getRoot()
      .listNodes()
      .some((n) => n.getExtras().asset_id === d.id),
  );
  assert.equal(run.artifact.params.finish, 4);
  assert.notDeepEqual(run.artifact.meshes, (await original(d)).artifact.meshes);
  assert.deepEqual(getDocument(chair), before);
  await assert.rejects(execute(d, { production: true }), /isolated/);
});
test("private component edits stay inside a single copy across export and replay", async () => {
  const id = "everyday-cutting-board",
    a = duplicate(id),
    before = getDocument("part-panel");
  const i = a.design.forms.indexOf("panel"),
    b = forkPart(a, i);
  assert.equal(a.steps[i].use, "part-panel");
  assert.match(b.steps[i].use, /^part-remix-/);
  const c = replacePart(b, i, "frame@100,20,90");
  assert.equal(c.steps[i].use, b.steps[i].use);
  assert.notEqual(c.lock.dependencies[0].digest, b.lock.dependencies[0].digest);
  assert.ok((await validate(c)).proof.bytes > 100);
  assert.deepEqual(getDocument("part-panel"), before);
  assert.equal(duplicate(id).steps[i].use, "part-panel");
});
test("imports and advanced editing cannot replace locks, bindings or validation", () => {
  const a = duplicate(chair);
  for (const change of [
    (x) => (x.lock.engine = "old"),
    (x) => (x.studio.origin.digest = "bad"),
    (x) => (x.steps[0].use = "arbitrary"),
    (x) => (x.studio.stage = "curated"),
    (x) => (x.version = "bad"),
    (x) => x.children.push(getDocument("part-panel")),
    (x) => (x.studio.defaults.params.extra = 1),
  ]) {
    const b = structuredClone(a);
    change(b);
    assert.throws(() => verify(b));
    assert.throws(() => recompile(a, b));
  }
  const next = structuredClone(a);
  next.design.forms[1] = "back";
  assert.equal(recompile(a, next).steps[1].use, "shape-back");
  assert.throws(() => edit(a, { forms: [] }));
  assert.throws(() => edit(a, { forms: ["unknown"] }));
  assert.throws(() => edit(a, { params: { width: 999 } }));
  assert.throws(() => parseJSON('{"__proto__":3}'));
});
test("native, image and workflow remixes remain bound to the original trusted provider", async () => {
  for (const id of [
    "factory-object-weapon-ballista",
    "factory-texture-coral",
    "solar-system",
  ]) {
    const a = duplicate(id),
      m = manifest(id);
    assert.equal(a.steps[0].use, id);
    assert.equal(a.steps[0].version, m.version);
    assert.throws(() => edit(a, { forms: ["panel"] }));
    const b = edit(a, { seed: "22" });
    assert.ok((await validate(b)).proof.bytes);
    const tamper = structuredClone(b);
    tamper.steps[0].use = chair;
    await assert.rejects(execute(tamper));
  }
});
test("review files replay, require changes and cannot self-curate", async () => {
  const a = duplicate(chair);
  await assert.rejects(review(a, "unchanged"));
  const r = await review(seatSupport(a, "Sled"), "Change the supports");
  assert.deepEqual(await checkReview(r), r.document);
  r.stage = "curated";
  await assert.rejects(checkReview(r));
});

test("mutating a detached draft cannot alter published ports or a sibling", () => {
  const m = getDocument(chair),
    d = duplicate(chair),
    peer = duplicate(d);
  d.inputs.state = "bad";
  d.studio.origin.version = "2.0.0";
  assert.deepEqual(getDocument(chair), m);
  assert.equal(verify(peer).inputs.state, "object");
  assert.throws(() => verify(d));
});
test("orbital evidence checks the output and rejects modified review files", async () => {
  const packet = await review(
    duplicate("solar-system", { seed: "45" }),
    "Compare a new orbital layout",
  );
  assert.deepEqual(await checkReview(packet), packet.document);
  packet.proof.output = "sha256:" + "a".repeat(64);
  await assert.rejects(checkReview(packet), /mismatch/);
});
