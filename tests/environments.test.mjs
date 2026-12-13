import test from "node:test";
import assert from "node:assert/strict";
import { invoke } from "../src/api/index.js";
import { scenes, layout, environmentId } from "../src/environments/index.js";
import { render } from "../environments/render.mjs";
import { readFile } from "node:fs/promises";

test("ten environments are indexed by the SDK and registry", async () => {
  const found = (
    await invoke("discover", { query: "factory-environment-" })
  ).filter((x) => x.environment);
  assert.equal(found.length, 10);
  const registry = JSON.parse(
    await readFile(new URL("../registry.json", import.meta.url)),
  );
  assert.deepEqual(
    found.map((x) => x.id).sort(),
    registry.kits
      .filter((k) => k.metadata.environment)
      .map((k) => k.id)
      .sort(),
  );
});
for (const scene of scenes)
  test("environment " + scene.id, async () => {
    const request = { kitId: environmentId(scene.id) };
    const generated = await invoke("generate", request);
    const data = generated.artifact.metadata.layout;
    assert.ok(generated.valid);
    assert.equal(data.pipelineDigest, scene.referenceDigest);
    assert.deepEqual(data, layout(scene.seed));
    assert.equal(data.tree.length, 11);
    assert.ok(
      (await invoke("validate", { request, digest: generated.digest })).valid,
    );
    const alt = await invoke("generate", {
      ...request,
      seed: 9367,
      params: { relief: 1.2, spread: 0.75 },
    });
    assert.ok(alt.valid);
    assert.notDeepEqual(alt.artifact.metadata.layout.points, data.points);
    const glb = await invoke("export", { request, format: "glb" });
    assert.equal(Buffer.from(glb).toString("ascii", 0, 4), "glTF");
    const recipe = await invoke("export", { request });
    assert.equal(recipe.digest, generated.digest);
  });
test("render entrypoint rejects invalid IDs and parameters before spawning", async () => {
  await assert.rejects(render({ id: "../stage" }), /Unknown/);
  await assert.rejects(render({ id: "mills", seed: -1 }), /uint32/);
  assert.throws(() => layout(42, { spread: 9 }), /spread/);
});
