import test from "node:test";
import assert from "node:assert/strict";
import { districts, region, decision } from "../src/frontier.js";
const w = { id: 27, reality: 0, key: "sample/S27/P1/R0", suitability: 1 };
test("Regional commissions require suitable sites and stay seeded", () => {
  const create = () => districts(w, (n) => n[1] > 0.1);
  const sites = create();
  assert.deepEqual(sites, create());
  assert.equal(sites.length, 9);
  assert.ok(sites.every((i) => i.normal[1] > 0.1));
  assert.equal(new Set(sites.map((i) => i.key)).size, 9);
  assert.deepEqual(
    districts(w, () => false),
    [],
  );
  assert.throws(() => districts(w, () => true, 100));
  assert.notDeepEqual(
    sites,
    districts({ ...w, key: "sample/S27/P1/R1" }, () => true),
  );
});
test("A stressed animal and a recognized traveler produce different actions", () => {
  assert.equal(decision("grazer", { range: 4 }).action, "flee");
  assert.equal(decision("warden", { range: 3, permit: true }).action, "allow");
  assert.ok(!region({ ...w, suitability: 0 }).inhabitants.includes("grazer"));
});
