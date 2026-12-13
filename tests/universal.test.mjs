import test from "node:test";
import assert from "node:assert/strict";
import { invoke, catalog, createFactory } from "../src/api/index.js";
import { spawnSync } from "node:child_process";
const data = {
  points: [
    [0, 0],
    [4, 0],
    [0, 3],
    [4, 3],
  ],
  values: [2, 3, 4, 7],
  k: 2,
  lanes: 2,
  threshold: 1,
  window: 2,
};
test("catalog, DAG and execution of every operator", async () => {
  const c = catalog(),
    ops = [...c.original, ...c.additional];
  assert.equal(new Set(ops.map((x) => x.id)).size, 63);
  const seen = new Set();
  for (const x of await invoke("discover"))
    if (x.kind === "work") {
      assert.ok(x.dependencies.every((id) => seen.has(id)));
      seen.add(x.id);
    }
  assert.equal(seen.size, 326);
  for (const { id, out } of ops) {
    const p = await invoke("compose", { operator: id });
    const request = {
      operator: id,
      data: Object.fromEntries((p.inputs ?? []).map((x) => [x, data[x]])),
    };
    const v = await invoke("generate", request);
    assert.ok(v.valid && v.product[out] !== undefined, id);
    assert.ok(
      v.trace.some((x) => (x.id ?? x) === id),
      id,
    );
  }
});
test("pipeline resolves links, invalid cycles fail", async () => {
  const nodes = [
    {
      id: "summary",
      request: { outputs: ["mean"] },
      links: { "data.values": "trend.product.deltas" },
    },
    {
      id: "trend",
      request: { outputs: ["deltas"], data: { values: [2, 5, 10] } },
    },
  ];
  const r = await invoke("simulate", { nodes });
  assert.equal(r.results.summary.product.mean, 4);
  nodes[1].links = { "data.values": "summary.product.mean" };
  await assert.rejects(invoke("compose", { nodes }), /cyclic/);
});
test("local repair preserves other components and registration replays", async () => {
  const f = createFactory(),
    q = {
      goal: "coastal settlement",
      years: 100,
      offsets: { "house-1": 0.25 },
    };
  const a = await f("simulate", q),
    b = await f("repair", q);
  assert.equal(a.valid, false);
  assert.equal(b.valid, true);
  assert.equal(b.history.length, 100);
  assert.deepEqual(
    a.parts.filter((x) => x.id !== "house-1"),
    b.parts.filter((x) => x.id !== "house-1"),
  );
  const entry = await f("register", { request: b.request, digest: b.digest });
  assert.equal((await f("generate", { recipeId: entry.id })).digest, b.digest);
  await assert.rejects(f("register", { request: q, digest: b.digest }));
  assert.equal(
    (await f("validate", { request: b.request, digest: "tampered" })).valid,
    false,
  );
  assert.equal(
    new TextDecoder().decode(
      (await f("export", { request: b.request, format: "glb" })).slice(0, 4),
    ),
    "glTF",
  );
});
test("unknowns stay isolated and limits are enforced", async () => {
  assert.equal(
    (await invoke("decompose", { goal: "spin a glass nebula" })).tasks.length,
    1,
  );
  assert.equal(
    (
      await invoke("generate", {
        outputs: ["treeLength"],
        limits: { treeLength: 0 },
        data: { points: data.points },
      })
    ).valid,
    false,
  );
  await assert.rejects(invoke("generate", { kitId: "file:///elsewhere" }));
});
test("tilted joint, signed support distance and generator", async () => {
  const target = [
      [0, 0, 0],
      [1, 0, 0],
      [0, 1, 0],
    ],
    rim = [
      [0, 0, 0],
      [1, 0, 0.01],
      [0, 1, 0],
    ];
  const q = { kind: "rim-fit", input: { rim, target } };
  assert.equal((await invoke("generate", q)).valid, false);
  assert.equal((await invoke("repair", q)).valid, true);
  assert.equal(
    (
      await invoke("generate", {
        kind: "plane-contact",
        input: { point: [0, -2, 0], normal: [0, 1, 0], origin: [0, 0, 0] },
      })
    ).product.gap,
    -2,
  );
  assert.ok(
    (await invoke("generate", { kitId: "factory-object-foliage-tree" })).valid,
  );
});
test("stdio MCP initialization, discovery and invocation", () => {
  const messages = ["initialize", "tools/list", "tools/call"].map(
    (method, id) =>
      JSON.stringify({
        jsonrpc: "2.0",
        method,
        id,
        params: {
          name: "generate",
          arguments: { goal: "mean", data: { values: [3, 7] } },
        },
      }),
  );
  const result = spawnSync(process.execPath, ["scripts/factory.mjs", "mcp"], {
    input: messages.join("\n"),
    encoding: "utf8",
  });
  const [init, list, call] = result.stdout.trim().split("\n").map(JSON.parse);
  assert.ok(init.result.capabilities.tools);
  assert.equal(list.result.tools.length, 10);
  assert.equal(JSON.parse(call.result.content[0].text).product.mean, 5);
});
test("HTTP JSON API replays the SDK result and rejects browser origins", async () => {
  const { spawn } = await import("node:child_process");
  const { once } = await import("node:events");
  const child = spawn(process.execPath, ["scripts/factory.mjs", "serve", "0"]);
  try {
    const [line] = await once(child.stderr, "data");
    const endpoint =
      "http://" + String(line).trim().split(" ").pop() + "/invoke";
    const input = { goal: "median and mean", data: { values: [1, 4, 19] } };
    const post = (origin) =>
      fetch(endpoint, {
        method: "POST",
        headers: { "content-type": "application/json", ...origin },
        body: JSON.stringify({ command: "generate", input }),
      });
    assert.deepEqual(
      await (await post({})).json(),
      JSON.parse(JSON.stringify(await invoke("generate", input))),
    );
    assert.equal(
      (await post({ origin: "https://example.invalid" })).status,
      403,
    );
  } finally {
    child.kill();
  }
});
test("independent tree parts and unfamiliar real-valued and topology requests", async () => {
  const q = { kitId: "factory-object-foliage-tree", seed: "canopy" };
  const a = await invoke("generate", q),
    b = await invoke("generate", {
      ...q,
      translations: { "foliage-pods": [0, 0.1, 0] },
    });
  assert.deepEqual(
    a.artifact.meshes.find((x) => x.id === "wood-structure"),
    b.artifact.meshes.find((x) => x.id === "wood-structure"),
  );
  assert.notEqual(a.digest, b.digest);
  for (const request of [
    { goal: "forest landscape with trail" },
    { goal: "production schedule" },
    { goal: "maze" },
    { goal: "delivery network" },
    {
      outputs: ["trend", "peaks"],
      data: { values: [1, 3, 7, 1, 10, 2], window: 2 },
    },
  ]) {
    const x = await invoke("generate", request);
    assert.equal(x.valid, true, request.goal);
    assert.ok((await invoke("validate", { request, digest: x.digest })).valid);
  }
});
