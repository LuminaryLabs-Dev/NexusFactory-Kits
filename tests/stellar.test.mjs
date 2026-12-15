import test from "node:test";
import assert from "node:assert/strict";
import { system, investigation } from "../src/survey.js";
import { catalog, resolve } from "../src/continuum.js";
test("catalog coverage, satellites, nonliving leads and repeatability", () => {
  const c = catalog("Survey");
  let moons = 0,
    planets = 0;
  for (let i = 0; i < 10000; i++) {
    const a = system(c.seed, i);
    assert.deepEqual(a, system(c.seed, i));
    for (const p of a.planets) {
      planets++;
      moons += p.moons.length;
    }
    for (let j = 0; j < 3; j++) {
      const w = resolve(c, i, j),
        lead = investigation(w, i);
      assert.ok(lead.id.startsWith(w.key) && lead.stages.length === 4);
      if (!w.suitability) assert.ok(!/throat|path|water/.test(lead.name));
    }
  }
  console.log({ planets, moons });
  assert.equal(system(c.seed, 2713).planets[0].moons[0].name, "Lark");
});
import { staging } from "../src/staging.js";
test("stage one person per bound site and preserve identity after revisiting", () => {
  const b = {
    site: "ridge",
    actor: "walker",
    zone: "shore",
    point: [10, 20],
    prop: "bench",
  };
  const input = { seed: "sun", beats: [b, b], zone: "shore", choices: [] };
  const rows = staging(input);
  assert.equal(rows.length, 1);
  const revisited = staging({ ...input, choices: [1] })[0];
  assert.deepEqual(revisited.appearance, rows[0].appearance);
  assert.equal(revisited.answer, 1);
  assert.deepEqual(staging({ ...input, zone: "air" }), []);
});
