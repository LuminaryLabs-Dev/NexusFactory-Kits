import { engine } from "../src/unified/contract.js";
import { executeDocument, getDocument } from "../src/unified/index.js";
import { sha256 } from "../src/foundation/hash.js";
import { createSculptKit } from "../src/foundation/sculpt-kit.js";
import { openPortable } from "../src/portable/adapter.js";
import { realize } from "../src/portable/geometry.js";
import { verify, manifest, inspect, edit, reference } from "./documents.js";

export function formats(m) {
  return m.provider
    ? ["json"]
    : m.provides.filter((p) => p.startsWith("export:")).map((p) => p.slice(7));
}
function summarize(m, request, run, start, services) {
  const inputs = structuredClone(request);
  const artifact = run.artifact;
  return {
    artifact,
    request: inputs,
    product: run.product,
    receipt: run.receipt,
    digest: artifact?.deterministicHash ?? run.outputs.result.digest,
    elapsed: performance.now() - start,
    formats: formats(m),
    async export(format = formats(m)[0]) {
      if (!formats(m).includes(format))
        throw Error("Unsupported export " + format);
      if (artifact) return services.export(artifact, format);
      return {
        text: JSON.stringify(run.product),
        fileName: m.id + ".json",
        mimeType: "application/json",
        format: "json",
      };
    },
  };
}
async function render(doc, m) {
  const { studio, children, revision, ...source } = doc;
  // Execute the verified draft in a private service. No changes to registered stages.
  const session = await openPortable(source, children);
  const kit = createSculptKit(
    {
      id: doc.id,
      version: doc.version,
      displayName: studio.title,
      parameterSchema: m.parameterSchema,
      domainPath: m.domainPath,
    },
    async ({ seed, params }) => {
      const { outputs, receipt } = await session
        .fork()
        .produce({ state: { params, seed, parts: [] } });
      const body = realize({
        design: source.design,
        params,
        seed,
        parts: outputs.state.parts,
      });
      body.metadata = {
        ...body.metadata,
        asset_id: doc.id,
        producer: source.fingerprint,
        origin: studio.origin,
        revision,
        receipt,
      };
      return body;
    },
  );
  const artifact = await kit.services.generate(studio.defaults);
  return {
    artifact,
    receipt: artifact.metadata.receipt,
    services: kit.services,
  };
}
async function provider(m) {
  if (m.provider) return;
  const mod = await import(new URL("../" + m.source.module, import.meta.url));
  return (mod[m.source.exportName] ?? mod.default).services;
}
export async function original(input) {
  const d = verify(input),
    m = manifest(d.studio.origin.id);
  const defaults = inspect(m.id).defaults;
  const start = performance.now(),
    run = await executeDocument(getDocument(m.id), defaults);
  return summarize(m, defaults, run, start, await provider(m));
}
export async function execute(input, override = {}) {
  if (
    override.production ||
    Object.keys(override).some((k) => !["params", "seed"].includes(k))
  )
    throw Error("Drafts are for isolated previews only");
  const d = Object.keys(override).length
    ? edit(input, {
        seed: override.seed,
        params: { ...input.studio.defaults.params, ...override.params },
      })
    : verify(input);
  const m = manifest(d.studio.origin.id),
    start = performance.now();
  if (d.design) {
    const run = await render(d, m);
    return summarize(m, d.studio.defaults, run, start, run.services);
  }
  // Native and workflow providers keep ownership of their output and validation.
  // The parent is independently versioned. Never resolve modules supplied by a file.
  const { createFactoryService } = await engine();
  let child;
  const op = {
    id: m.id,
    version: m.version,
    inputs: d.inputs,
    outputs: d.outputs,
    fingerprint: d.studio.origin.digest,
    async execute({ request }) {
      child = await executeDocument(getDocument(m.id), request);
      return {
        result: {
          id: m.id,
          digest:
            child.artifact?.deterministicHash ?? child.outputs.result.digest,
        },
      };
    },
  };
  const service = createFactoryService((id) => (id === m.id ? op : undefined));
  const session = service.openDocument(JSON.stringify(d));
  const run = await session.produce({ request: d.studio.defaults });
  if (run.outputs.result.id !== m.id || !child.receipt?.digest)
    throw Error("Wrong provider receipt");
  return summarize(
    m,
    d.studio.defaults,
    { ...child, receipt: run.receipt },
    start,
    await provider(m),
  );
}
export function differences(input) {
  const d = verify(input),
    m = inspect(d.studio.origin.id);
  const out = [],
    add = (field, a, b) => {
      if (JSON.stringify(a) !== JSON.stringify(b))
        out.push({ field, before: a, after: b });
    };
  add("Seed", m.defaults.seed, d.studio.defaults.seed);
  for (const k of new Set([
    ...Object.keys(m.defaults.params),
    ...Object.keys(d.studio.defaults.params),
  ]))
    add(k, m.defaults.params[k], d.studio.defaults.params[k]);
  if (d.design) {
    for (let i = 0; i < Math.max(m.forms.length, d.design.forms.length); i++)
      add("Step " + (i + 1), m.forms[i], d.design.forms[i]);
    for (const [form, part] of Object.entries(d.studio.privateParts))
      add("Local " + form, part.source, part.id);
  }
  return out;
}
function checkFile(d, file) {
  if (file.format === "glb") {
    const b = file.bytes,
      v = new DataView(b.buffer, b.byteOffset, b.byteLength);
    if (
      v.getUint32(0, true) !== 0x46546c67 ||
      v.getUint32(4, true) !== 2 ||
      v.getUint32(8, true) !== b.length ||
      v.getUint32(16, true) !== 0x4e4f534a
    )
      throw Error("Invalid GLB header");
    const tree = JSON.parse(
      new TextDecoder().decode(b.slice(20, 20 + v.getUint32(12, true))),
    );
    if (!tree.meshes?.length || !tree.nodes?.length) throw Error("Empty GLB");
    if (
      d.design &&
      tree.nodes[tree.scenes[tree.scene].nodes[0]].extras?.asset_id !== d.id
    )
      throw Error("Export identity mismatch");
    return tree;
  } else if (file.format === "png") {
    if (
      !file.bytes ||
      ![137, 80, 78, 71, 13, 10, 26, 10].every((n, i) => file.bytes[i] === n)
    )
      throw Error("Invalid PNG");
  } else if (file.format === "json") JSON.parse(file.text);
  else throw Error("Unsupported proof format");
}
export function contentKey(d) {
  return sha256([d.studio.origin, d.studio.defaults, d.design?.forms ?? null]);
}
export async function validate(input) {
  const d = verify(input),
    a = await execute(d),
    b = await execute(d);
  if (
    !a.receipt?.digest ||
    a.receipt.digest !== b.receipt?.digest ||
    a.digest !== b.digest
  )
    throw Error("Replay mismatch");
  const file = await a.export();
  const tree = checkFile(d, file);
  const fingerprint = contentKey(d);
  const proof = {
    factory: reference(d),
    fingerprint,
    receipt: a.receipt.digest,
    output: a.digest,
    format: file.format,
    bytes: file.bytes?.byteLength ?? new TextEncoder().encode(file.text).length,
  };
  return { proof, run: a, file, tree };
}
// A runtime's raw receipt includes double-precision intermediates and its own
// internal stage hashes. Compare the actual exported buffers across runtimes.
// Keep both exact same-runtime checks above, including the artifact digest.
async function binaryHash(bytes) {
  const hash = await crypto.subtle.digest("SHA-256", bytes);
  return (
    "sha256:" +
    Array.from(new Uint8Array(hash), (b) =>
      b.toString(16).padStart(2, "0"),
    ).join("")
  );
}
async function crossRuntime({ proof, tree, file }, sourceId) {
  let output;
  if (tree) {
    const v = new DataView(
      file.bytes.buffer,
      file.bytes.byteOffset,
      file.bytes.byteLength,
    );
    const index = 20 + v.getUint32(12, true);
    if (
      v.getUint32(index + 4, true) !== 0x004e4942 ||
      index + 8 + v.getUint32(index, true) !== v.byteLength
    )
      throw Error("Invalid GLB buffer length");
    const binary = file.bytes.slice(index + 8);
    for (const a of tree.accessors) {
      if (a.componentType !== 5126) continue;
      const view = tree.bufferViews[a.bufferView];
      const data = new Float32Array(
        binary.buffer,
        view.byteOffset ?? 0,
        view.byteLength / 4,
      );
      // Canonicalize roundoff close to zero without mutating the user's GLB.
      for (let i = 0; i < data.length; i++)
        if (Math.abs(data[i]) < 1e-10) data[i] = 0;
    }
    output = sha256({
      buffer: await binaryHash(binary),
      meshes: tree.meshes,
      materials: tree.materials,
      nodes: tree.nodes.map(({ extras, ...node }) => node),
      scene: tree.scenes,
      views: tree.bufferViews,
      accessors: tree.accessors.map(({ min, max, ...a }) => a),
    });
  } else if (file.bytes) output = await binaryHash(file.bytes);
  else {
    const product = JSON.parse(file.text);
    // Browser and Node trigonometry can differ by one floating-point unit.
    // Only compare orbital positions at the existing spatial precision.
    if (sourceId === "solar-system")
      product.positions = product.positions.map((xyz) =>
        xyz.map((x) => Number(x.toFixed(9))),
      );
    output = sha256(product);
  }
  return {
    factory: proof.factory,
    fingerprint: proof.fingerprint,
    format: proof.format,
    output,
  };
}
export async function review(input, note) {
  const doc = verify(input),
    changes = differences(doc);
  if (!changes.length || !note?.trim() || note.length > 1200)
    throw Error("Make a change and explain the improvement");
  const proof = await crossRuntime(await validate(doc), doc.studio.origin.id);
  return {
    schema: "nexusfactory.review/1",
    stage: "draft",
    document: doc,
    note: note.trim(),
    changes,
    proof,
  };
}
export async function checkReview(candidate) {
  if (
    candidate?.schema !== "nexusfactory.review/1" ||
    sha256(candidate) !==
      sha256(await review(candidate.document, candidate.note))
  )
    throw Error("Review evidence mismatch");
  return verify(candidate.document);
}
