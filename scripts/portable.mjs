import {handle,packRegistered} from './unified-cli.mjs'
import {catalog as allProducers} from '../src/unified/index.js'
import { mkdir, writeFile, readFile, copyFile } from "node:fs/promises";
import { join, resolve } from "node:path";
import { createHash } from "node:crypto";
import { strict as assert } from "node:assert";
import {
  library,
  documents,
  portableManifests,
  expand,
} from "../src/portable/library.js";
import {
  brief,
  openPortable,
  compileDocument,
  portableKit,
} from "../src/portable/adapter.js";
import {
  impact,
  promote,
  assertVersion,
  checkGraph,
} from "../src/portable/lifecycle.js";
import { recordFor } from "../src/portable/records.js";
import {
  extensions,
  overrides,
  revisions,
} from "../src/portable/extensions.js";
import { deriveSeed } from "../src/foundation/random.js";
import { qualify } from "./qualify-portable.mjs";
const args = process.argv.slice(2);
const option = args.indexOf("--candidate");
const file = option < 0 ? null : args.splice(option, 2)[1];
if (option >= 0 && !file)
  throw Error("Expected a path to the draft .nexus file");
const [action, id, arg, ...rest] = args;
const root = new URL("../", import.meta.url);
const json = (v) => JSON.stringify(v, null, 2) + "\n";
const result = (value) => console.log(json(value));
const read = async (path) => JSON.parse(await readFile(path, "utf8"));
const requireKit = (id) => {
  const k = library.get(id);
  if (!k) throw Error("Unknown portable producer " + id);
  return k;
};
const getParts = (design) =>
  Array.from(documents.values())
    .filter((x) => x.design.helper && design.forms.includes(x.design.forms[0]))
    .sort(
      (a, b) =>
        design.forms.indexOf(a.design.forms[0]) -
        design.forms.indexOf(b.design.forms[0]),
    );
const newer = (a, b) => {
  const x = assertVersion(a).split(".").map(Number),
    y = assertVersion(b).split(".").map(Number);
  for (let i = 0; i < 3; i++) if (x[i] !== y[i]) return x[i] > y[i];
  return false;
};
let candidate = null;
const reviewFor = (m) =>
  file && candidate?.doc.id === m.id ? candidate.review : recordFor(m);
if (file) {
  if (
    ![
      "adopt",
      "promote",
      "review",
      "inspect",
      "validate",
      "compose",
      "check",
      "pack",
    ].includes(action)
  )
    throw Error("Unsupported candidate action");
  const doc = await read(file),
    d = doc.design,
    current = requireKit(id).manifest;
  if (
    id !== doc.id ||
    !newer(d.version, current.version) ||
    d.collection !== current.metadata.collection ||
    d.family !== current.metadata.family ||
    d.helper !== current.metadata.helper
  )
    throw Error("Expected newer version of the same ID and family");
  const children = d.helper ? [] : getParts(d);
  await openPortable(doc, children);
  const base = portableKit(doc, children);
  let review = null;
  try {
    review = await read(file + ".review.json");
  } catch (e) {
    if (e.code !== "ENOENT") throw e;
  }
  const kit = review
    ? portableKit(doc, children, expand(base.manifest, review))
    : base;
  candidate = { doc, review, manifest: kit.manifest };
  // Only this CLI process sees the draft. No mutation of the active checkout.
  documents.set(id, doc);
  library.set(id, kit);
  portableManifests[portableManifests.findIndex((m) => m.id === id)] =
    kit.manifest;
}
async function update() {
  await writeFile(
    new URL("src/portable/extensions.js", root),
    "export const extensions = " +
      json(extensions) +
      "export const overrides = " +
      json(overrides) +
      "export const revisions = " +
      json(revisions),
  );
  await import("./build-portable.mjs?refresh");
}
async function pack(id, dir) {
  const k = requireKit(id),
    m = k.manifest;
  const target = join(dir, id, m.version);
  await mkdir(target, { recursive: true });
  const files = {
    "factory.nexus": documents.get(id),
    "dependencies.json": k.services.dependencies(),
    "lock.json": documents.get(id).lock,
    "lifecycle.json": reviewFor(m),
    "manifest.json": m,
    "examples.json": ["default", "minimum", "maximum"].map((bound) => ({
      seed: deriveSeed(id, "variant:0"),
      params: Object.fromEntries(
        m.parameterSchema.map((p) => [p.id, p[bound]]),
      ),
    })),
  };
  for (const [name, data] of Object.entries(files))
    await writeFile(join(target, name), json(data));
  for (const name of ["index.js", "test.mjs"])
    await copyFile(
      new URL("scripts/portable-template/" + name, root),
      join(target, name),
    );
  await writeFile(
    join(target, "package.json"),
    json({
      type: "module",
      private: true,
      peerDependencies: { "@luminarylabs/nexusfactory-kits": "0.3.x" },
    }),
  );
  await writeFile(
    join(target, "README.md"),
    "# " +
      m.displayName +
      "\n\n" +
      m.metadata.family +
      " · " +
      m.lifecycle.stage +
      " · " +
      m.version +
      "\n\n" +
      m.lifecycle.limitations +
      " Inputs use cm. GLB output uses m and Y up. Install the locked Kits checkout next to this package and run `node test.mjs`.\n",
  );
  await writeFile(
    join(target, "CHANGELOG.md"),
    "# " + m.version + "\n\nProducer " + m.metadata.producer + "\n",
  );
  return target;
}
if (!file&&await handle(action,id,arg)) {
  // Shared entry point for all portable families.
} else if (action === "discover") {
  result(
    portableManifests
      .filter(
        (m) =>
          (!arg || m.lifecycle.stage === arg) &&
          (!id ||
            [m.id, m.displayName, m.metadata.family]
              .join(" ")
              .toLowerCase()
              .includes(id.toLowerCase())),
      )
      .map((m) => [m.id, m.version, m.lifecycle.stage]),
  );
} else if (action === "inspect" || action === "review") {
  const { manifest } = requireKit(id);
  result({
    manifest,
    producer: documents.get(id),
    review: reviewFor(manifest),
  });
} else if (action === "impact") {
  requireKit(id);
  result(impact(portableManifests, id));
} else if (action === "pack") {
  if (!arg) throw Error("Supply output directory");
  for (const key of id === "all" ? library.keys() : [id])
    console.log(await pack(key, resolve(arg)));
  if(id==="all")for(const x of allProducers.filter(m=>m.provider))console.log(await packRegistered(x.id,resolve(arg)));
} else if (action === "scaffold") {
  if (!id || !arg || rest.length < 4)
    throw Error("scaffold directory Slug width height depth component ...");
  const design = brief(
    [arg, ...rest].join(" "),
    "Custom",
    "Extensions",
    "0.1.0",
  );
  if (library.has(design.id)) throw Error("ID already registered");
  const document = compileDocument(design, getParts(design));
  await mkdir(id, { recursive: true });
  await writeFile(join(id, "factory.nexus"), json(document), { flag: "wx" });
  result(document);
} else if (action === "register") {
  const doc = await read(id);
  const d = doc.design;
  if (library.has(d.id))
    throw Error("Existing registration will not be overwritten");
  assert.equal(d.collection, "Extensions");
  const design = brief(
    [d.title.replaceAll(" ", "-"), ...d.dimensions, ...d.forms].join(" "),
    d.family,
    d.collection,
    d.version,
  );
  assert.deepEqual(d, design);
  await openPortable(doc, getParts(d));
  extensions.push(d);
  await update();
  result({ id: d.id, stage: "scaffolded" });
} else if (action === "compose" || action === "check") {
  const ids = id ? [id] : [...library.keys()];
  if (!file) checkGraph(portableManifests);
  for (const key of ids) {
    const k = requireKit(key);
    const session = await openPortable(
      documents.get(key),
      k.services.dependencies(),
      action === "compose",
    );
    if (action === "compose")
      result(
        (
          await session.produce({
            state: { params: { profile: 2 }, seed: key, parts: [] },
          })
        ).receipt,
      );
  }
  result({ checked: id?ids.length:allProducers.length });
} else if (action === "validate") {
  const out = resolve(arg ?? ".nexusfactory/proofs");
  await mkdir(out, { recursive: true });
  const record = await qualify(id, out);
  const digest = createHash("sha256")
    .update(await readFile(join(out, id + ".json")))
    .digest("hex");
  const evidence = {
    id,
    version: record.version,
    fingerprint: record.fingerprint,
    contract: record.contract,
    example: record.example,
    ...Object.fromEntries(
      [
        "parameters",
        "invalidInput",
        "parent",
        "replay",
        "geometry",
        "export",
        "reopened",
        "distinct",
      ].map((k) => [k, digest]),
    ),
    configurations: record.configurations.map((c) => c.glb),
    evidence: "sha256:" + digest,
  };
  await writeFile(join(out, id + ".evidence.json"), json(evidence));
  result({
    id,
    fingerprint: record.fingerprint,
    proof: join(out, id + ".json"),
  });
} else if (action === "promote") {
  const { manifest: m } = requireKit(id);
  const evidence = await read(rest[0]);
  const record = reviewFor(m);
  const last = record
    ? expand(m, record)
    : promote(m, null, "scaffolded", {
        ...evidence,
        contract: m.metadata.producer,
      });
  const ev = { ...last.history.at(-1).evidence, ...evidence };
  const next = promote(m, last, arg, ev);
  if (arg === "curated") {
    const { proof } = await import("./verify-candidate.mjs");
    await proof({ manifest: m, review: { evidence: ev } }, rest[1]);
  }
  if (!file)
    checkGraph(
      portableManifests.map((x) =>
        x.id === id ? { ...m, lifecycle: { stage: next.stage } } : x,
      ),
    );
  const updated = { stage: next.stage, evidence: ev };
  if (file) await writeFile(file + ".review.json", json(updated));
  else {
    overrides[id] = updated;
    await update();
  }
  result(next);
} else if (action === "recompile") {
  const d = (await read(id)).design;
  const parts = d.helper ? [] : getParts(d);
  const next = compileDocument(d, parts);
  await openPortable(next, parts);
  await writeFile(arg, json(next), { flag: "wx" });
} else if (action === "adopt") {
  if (!file || candidate?.review?.stage !== "curated")
    throw Error("Supply a curated candidate");
  const affected = impact(portableManifests, id);
  if (affected.length)
    throw Error(
      "Migrate dependent pins together before adoption: " + affected.join(", "),
    );
  const { proof } = await import("./verify-candidate.mjs");
  await proof(candidate, arg);
  checkGraph(portableManifests);
  revisions[id] = candidate.doc.design;
  overrides[id] = candidate.review;
  await update();
  result({ id, version: candidate.doc.version });
} else if (action === "version") {
  const d = structuredClone(requireKit(id).services.document().design);
  if (!newer(arg, d.version)) throw Error("Expected a newer version");
  d.version = arg;
  await writeFile(
    rest[0],
    json(compileDocument(d, d.helper ? [] : getParts(d))),
    { flag: "wx" },
  );
} else if (action === "migration") {
  const from = requireKit(id).manifest,
    to = requireKit(arg).manifest;
  result({
    from: id,
    to: arg,
    dependents: impact(portableManifests, id),
    sameParameterContract:
      JSON.stringify(from.parameterSchema) ===
      JSON.stringify(to.parameterSchema),
    replacementReady: to.lifecycle.stage === "curated",
    sourcePreserved: true,
  });
} else
  throw Error(
    "Expected discover, scaffold, register, inspect, impact, check, compose, validate, review, promote, version, recompile, adopt, migration or pack",
  );
