import assert from "node:assert/strict";
import test from "node:test";
import { orbits, terrain, forest, position } from "../src/solar.js";
test("seeded system, closed orbits and low-detail forest", () => {
  const { value } = orbits.execute({ seed: "42" });
  assert.equal(value.bodies.length, 8);
  for (const b of value.bodies)
    assert(Math.abs(position(b, b.period)[0] - position(b, 0)[0]) < 1e-9);
  const ground = terrain("42");
  assert.deepEqual(terrain("42", 80, 40), terrain("42", 80, 40));
  assert.notDeepEqual(terrain("42", 80, 40), terrain("41", 80, 40));
  let count = 0;
  const total = forest("42", ground, (tile) => {
    for (let i = 0; i < tile.length; i += 4) {
      assert(
        Number.isFinite(tile[i] + tile[i + 1] + tile[i + 2]) && tile[i + 3] > 0,
      );
      count++;
    }
  });
  console.log("Tree population", total);
  assert.equal(total, count);
  assert(total >= 2000000);
});
