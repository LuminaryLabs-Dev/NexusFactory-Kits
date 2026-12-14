import test from "node:test";
import assert from "node:assert/strict";
import { grove, tick, treeGLB, treeArtifact } from "../src/ecology.js";
test("Neighbor response, recovery, order invariance, persistence and resource limits", () => {
  const a = grove(),
    single = tick(grove("42", 1), { steps: 24 }),
    pair = tick(a, { steps: 24 }),
    open = tick(a, { steps: 24, shyness: 0 });
  const span = (t) => treeArtifact(t).bounds.size[0];
  const width = (s) => s.trees.reduce((w, t) => w + span(t), 0);
  const resumed = tick(JSON.parse(JSON.stringify(pair)), {
    steps: 8,
    remove: 1,
  });
  console.log(
    "isolation paired unbounded restored",
    span(single.trees[0]),
    width(pair),
    width(open),
    span(resumed.trees[0]),
  );
  assert.ok(width(pair) < width(open));
  assert.ok(span(resumed.trees[0]) > span(pair.trees[0]));
  assert.deepEqual(
    tick({ ...a, trees: a.trees.reverse() }, { steps: 24 }),
    pair,
  );
  assert.deepEqual(
    treeGLB(pair.trees[0]),
    treeGLB(tick(tick(grove(), { steps: 10 }), { steps: 14 }).trees[0]),
  );
  assert.throws(() => tick(a, { water: 2 }));
  const dense = tick(grove("42", 12), { steps: 48 });
  assert.ok(dense.trees.length > 12);
  for (const t of dense.trees) assert.ok(treeGLB(t).length > 500);
  assert.equal(tick(dense, { light: 0, water: 0, steps: 50 }).trees.length, 0);
});
