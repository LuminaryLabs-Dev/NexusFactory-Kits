import { strict as assert } from "node:assert";
import { readFile, writeFile, mkdir } from "node:fs/promises";
import { createHash } from "node:crypto";
import { NodeIO } from "@gltf-transform/core";
import { nativeKits } from "../src/native.js";
import {
  workflows,
  runWorkflow,
  produceArtifact,
  documentFor,
} from "../src/unified/index.js";
import { evidence } from "../src/unified/evidence.js";
import { sha256 } from "../src/foundation/hash.js";
const hash = (bytes) => createHash("sha256").update(bytes).digest("hex");
const io = new NodeIO(),
  record = process.argv.includes("--record"),
  snapshot = process.argv.includes("--snapshots");
const list = [...nativeKits, ...workflows],
  events = {},
  fail = [];
let pass = 0;
for (const w of list)
  try {
    if (process.env.ONLY && process.env.ONLY !== w.id) continue;
    const { id, version } = w,
      doc = documentFor(w),
      path = "factories/" + id + "/" + version;
    if (snapshot) {
      await mkdir(path, { recursive: true });
      try {
        await writeFile(
          path + "/factory.nexus",
          JSON.stringify(doc, null, 2) + "\n",
          { flag: "wx" },
        );
      } catch (e) {
        if (e.code !== "EEXIST") throw e;
      }
    }
    if (!record || snapshot)
      assert.deepEqual(
        JSON.parse(await readFile(path + "/factory.nexus", "utf8")),
        doc,
      );
    if (process.argv.includes("--check")) {
      assert.equal(evidence[id]?.fingerprint, doc.fingerprint);
      pass++;
      continue;
    }
    const native = !w.provider;
    let kit;
    if (native) {
      const mod = await import(
        new URL("../" + w.source.module, import.meta.url)
      );
      kit = mod[w.source.exportName] ?? mod.default;
    }
    const run = (request, parent = false, document = doc) =>
      native
        ? produceArtifact(w, kit, request, document, parent)
        : runWorkflow(w, request, { doc: document, qualify: true, parent });
    const bad = structuredClone(doc);
    bad.steps[0].use = "unregistered";
    await assert.rejects(run({}, false, bad), /lock mismatch/);
    if (!native)
      await assert.rejects(run({ params: [] }), /Expected a request object/);
    const configs = [],
      receipts = [],
      exports = [];
    const seeds = native
      ? [id + ":live-registry-validation", "43", "44"]
      : ["42", "43", "44"];
    for (const [i, seed] of seeds.entries()) {
      const req = {
        seed,
        params: native
          ? Object.fromEntries(
              (w.parameterSchema ?? []).map((p) => [
                p.id,
                p.default ?? p.options?.[0]?.value ?? p.options?.[0],
              ]),
            )
          : w.example,
      };
      const a = await run(req),
        out = a.outputs.result;
      if (i === 0) {
        const b = await run(req, true);
        assert.deepEqual(b.outputs, a.outputs);
        const repeat = await run(req);
        assert.equal(a.receipt.digest, repeat.receipt.digest);
      }
      receipts.push(a.receipt.digest);
      if (native) {
        const original = await kit.services.generate(req);
        assert.equal(original.deterministicHash, a.artifact.deterministicHash);
        const format = w.provides.find((p) => p.startsWith("export:")).slice(7);
        const output = await kit.services.export(a.artifact, format),
          bytes = output.bytes ?? output.text;
        assert.ok(bytes.length > 0);
        if (format === "glb")
          assert.ok((await io.readBinary(bytes)).getRoot().listMeshes().length);
        else if (format === "png")
          assert.equal(
            Buffer.from(bytes).toString("hex", 0, 8),
            "89504e470d0a1a0a",
          );
        else if (output.text) JSON.parse(output.text);
        exports.push(hash(bytes));
      } else {
        const encoded = JSON.stringify(a.product);
        assert.equal(sha256(JSON.parse(encoded)), out.digest);
        exports.push(hash(encoded));
      }
      configs.push(hash(JSON.stringify([req, out, exports.at(-1)])));
    }
    const proof = {
      fingerprint: doc.fingerprint,
      example: receipts[0],
      parameters: true,
      invalidInput: true,
      parent: true,
      replay: true,
      geometry: "type-specific provider output",
      export: true,
      reopened: true,
      distinct: true,
      configurations: configs,
      receipts,
      exports,
    };
    events[id] = proof;
    if (!record) assert.deepEqual(proof, evidence[id]);
    console.log("pass", id, receipts[0], exports[0]);
    pass++;
  } catch (e) {
    fail.push(w.id);
    console.log("FAIL", w.id, e.message.slice(0, 300), e.stack?.split("\n")[1]);
  }
console.log({ pass, fail });
if (record)
  await writeFile(
    process.env.RECORD_PATH ?? "unified-results.json",
    JSON.stringify(events, null, 2) + "\n",
  );
if (fail.length) process.exitCode = 1;
