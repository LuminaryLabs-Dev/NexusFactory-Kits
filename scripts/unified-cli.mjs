import { readFile, writeFile, mkdir, copyFile } from "node:fs/promises";
import { join } from "node:path";
import {
  catalog,
  getDocument,
  getHistoryFor,
  executeDocument,
  lookup,
  source,
} from "../src/unified/index.js";
import { strict as assert } from "node:assert";
const find = (id) => catalog.find((m) => m.id === id);
const deps = (m) => m.dependencies ?? m.metadata?.dependencies ?? [];
const family = (m) => m.family ?? m.metadata?.family;
const json = (o) => JSON.stringify(o, null, 2) + "\n";
const print = (o) => console.log(json(o));
function children(m, seen = new Set()) {
  for (const key of deps(m)) {
    if (key === m.id) throw Error("Cycle " + key);
    if (!seen.has(key)) {
      seen.add(key);
      children(find(key), seen);
    }
  }
  return [...seen];
}
export async function packRegistered(id, dir) {
  const m = find(id),
    dest = join(dir, id, m.version);
  await mkdir(dest, { recursive: true });
  const doc = getDocument(id),
    meta = source(id);
  const files = {
    "factory.nexus": doc,
    "manifest.json": meta,
    "dependencies.json": children(m).map(getDocument),
    "lock.json": doc.lock,
    "lifecycle.json": getHistoryFor(id),
    "examples.json": [
      lookup(id) ? "42" : id + ":live-registry-validation",
      "43",
      "44",
    ].map((seed) => ({
      seed,
      params:
        lookup(id)?.example ??
        Object.fromEntries(
          meta.parameterSchema.map((p) => [
            p.id,
            p.default ?? p.options?.[0]?.value ?? p.options?.[0],
          ]),
        ),
    })),
    "package.json": {
      type: "module",
      private: true,
      peerDependencies: { "@luminarylabs/nexusfactory-kits": "0.3.x" },
    },
  };
  for (const [file, data] of Object.entries(files))
    await writeFile(join(dest, file), json(data));
  for (const file of ["index.js", "test.mjs"])
    await copyFile(
      new URL("unified-template/" + file, import.meta.url),
      join(dest, file),
    );
  await writeFile(
    join(dest, "README.md"),
    "# " +
      m.displayName +
      "\n\n" +
      family(m) +
      " · " +
      m.version +
      " · " +
      m.lifecycle.stage +
      "\n\nUse the matching Kits checkout and run `node test.mjs`. " +
      m.lifecycle.limitations +
      "\n",
  );
  await writeFile(
    join(dest, "CHANGELOG.md"),
    "# " + m.version + "\n\nPortable provider " + doc.fingerprint + "\n",
  );
  return dest;
}
export async function handle(action, id, arg) {
  const m = find(id),
    bound = m?.provider;
  if (action === "discover") {
    const q = (id ?? "").toLowerCase();
    print(
      catalog
        .filter(
          (x) =>
            (!arg || x.lifecycle.stage === arg) &&
            [x.id, x.displayName, family(x), x.provider]
              .join(" ")
              .toLowerCase()
              .includes(q),
        )
        .map((x) => [x.id, x.version, x.lifecycle.stage]),
    );
  } else if (action === "impact" && m) {
    const seen = new Set([id]);
    for (const key of seen)
      for (const x of catalog) if (deps(x).includes(key)) seen.add(x.id);
    print([...seen].slice(1));
  } else if (action === "check" && (!id || bound)) {
    const list = id ? [m] : catalog.filter((x) => x.provider);
    for (const x of list) {
      const stored = JSON.parse(
        await readFile(new URL("../" + x.path, import.meta.url)),
      );
      assert.deepEqual(stored, getDocument(x.id));
      for (const child of children(x))
        if (
          find(child).lifecycle.stage !== "curated" &&
          x.lifecycle.stage === "curated"
        )
          throw Error("Unqualified " + child);
    }
    if (!id) return false;
    print({ checked: list.length });
  } else if (
    action === "run" ||
    (bound && ["compose", "validate"].includes(action))
  ) {
    const request =
      action === "run" && arg
        ? JSON.parse(arg)
        : { seed: "42", params: lookup(id)?.example ?? {} };
    if (action === "run" && lookup(id)) {
      // Match SDK/MCP defaults so equivalent requests produce the same receipt.
      if (request.kitVersion != null && request.kitVersion !== m.version)
        throw Error("Incompatible kit version");
      request.seed ??= 42;
      request.params ??= {};
      request.production = request.production === true;
    }
    const doc = getDocument(id);
    const out = await executeDocument(doc, request, {
      parent: action === "compose",
    });
    if (action === "validate") {
      const repeat = await executeDocument(doc, request);
      assert.deepEqual(repeat.receipt, out.receipt);
    }
    const report = {
      id,
      version: m.version,
      stage: m.lifecycle.stage,
      receipt: out.receipt,
      hash: out.artifact?.deterministicHash ?? out.outputs.result.digest,
    };
    if (action === "validate" && arg) {
      await mkdir(arg, { recursive: true });
      await writeFile(join(arg, id + ".json"), json(report));
    }
    print(report);
  } else if (bound && ["review", "inspect"].includes(action)) {
    print({
      manifest: source(id),
      producer: getDocument(id),
      review: getHistoryFor(id).history.at(-1),
    });
  } else if (bound && action === "pack")
    console.log(await packRegistered(id, arg));
  else return false;
  return true;
}
