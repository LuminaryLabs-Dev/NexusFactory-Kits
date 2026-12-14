import test from "node:test";
import assert from "node:assert/strict";
import { designs, assemble, planet, patch, climate } from "../src/atlas.js";
test("Full design inventory, bounded addresses and stable region replay", () => {
  assert.throws(() => planet(10000));
  assert.equal(
    new Set(designs.map((d) => JSON.stringify(assemble(d.id)))).size,
    512,
  );
  for (let i = 0; i < 10000; i++) {
    const w = planet(i);
    assert.deepEqual(climate(w, 10), climate(climate(w, 4), 6));
    assert.deepEqual(patch(w, -2, 7), patch(planet(i), -2, 7));
  }
});

test("Shared neighboring tiles reproduce cover, colony and structural clearance", () => {
  const w = planet(9),
    cache = new Map();
  patch(w, 1, 0, cache);
  const a = patch(w, 0, 0, cache);
  assert.deepEqual(a, patch(w, 0, 0));
  const clipped = new Set();
  for (let i = 0; i < 12; i++) {
    const cache = new Map(),
      items = patch(w, i, 0, cache);
    for (const item of items)
      if (
        item.size <
        cache.get([9, i, 0].join("/")).find((o) => o.key === item.key).size
      )
        clipped.add(designs[item.id].role);
  }
  assert.deepEqual([...clipped].sort(), ["colony", "producer", "structure"]);
});
