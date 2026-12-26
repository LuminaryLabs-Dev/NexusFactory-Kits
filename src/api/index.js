import { recipes } from "../catalog.js";
import { connect } from "../unified/bridge.js";
import { lookup, runWorkflow } from "../unified/workflow.js";
import { createArtifact } from "../contracts.js";
import { kits } from "../catalog.js";
import {
  catalog,
  execute,
  build,
  graph,
  normalize,
  hash,
  replay,
} from "../composition/forge.js";
import mini from "../composition/mini.js";
import parse from "../composition/intent.js";
import { fit, alignSupport } from "../foundation/spatial.js";
import { harbor } from "../simulation/harbor.js";
import { exportArtifactGlb } from "../foundation/glb.js";

export {
  build,
  graph,
  normalize,
  replay,
  catalog,
  spawn,
} from "../composition/forge.js";
export { fit, alignSupport, harbor };
export const commands = [
  "observe",
  "discover",
  "decompose",
  "compose",
  "generate",
  "simulate",
  "validate",
  "repair",
  "register",
  "export",
];
const math = catalog();
const index = [...math.original, ...math.additional].map((x) => ({
  ...x,
  status: "available",
  kind: "operator",
}));
for (const kit of kits)
  index.push({
    id: kit.id,
    name: kit.displayName,
    ...(kit.metadata?.environment
      ? {
          environment: kit.metadata.environment,
          parameters: kit.parameterSchema,
          description:
            kit.metadata.environment.zone +
            " " +
            kit.metadata.environment.caption,
        }
      : {}),
    ...(kit.producer
      ? {
          stage: kit.producer.lifecycle.stage,
          parameters: kit.parameterSchema,
          family: kit.producer.family,
          version: kit.version,
          document: kit.producer.path,
        }
      : {}),
    ...(kit.lifecycle
      ? {
          stage: (kit.producer ?? kit).lifecycle.stage,
          parameters: kit.parameterSchema,
          family: kit.metadata.family,
          version: kit.version,
        }
      : {}),
    status:
      (kit.producer ?? kit).lifecycle &&
      ["scaffolded", "archived"].includes((kit.producer ?? kit).lifecycle.stage)
        ? "inspection"
        : (kit.producer ?? kit).lifecycle &&
            (kit.producer ?? kit).lifecycle.stage !== "curated"
          ? "preview"
          : "available",
    kind: "generator",
  });
for (const id of ["coastal-settlement", "rim-fit", "plane-contact"])
  index.push({ id, kind: "recipe", status: "available" });
for (const entry of recipes) {
  let item = index.find((x) => x.id === entry.id);
  if (!item) {
    item = { id: entry.id, kind: "workflow" };
    index.push(item);
  }
  Object.assign(item, {
    name: item.name ?? entry.displayName,
    family: entry.family,
    document: entry.path,
    stage: entry.lifecycle.stage,
    version: entry.version,
    runtime: entry.runtime,
    status: ["archived", "scaffolded"].includes(entry.lifecycle.stage)
      ? "inspection"
      : entry.lifecycle.stage === "curated"
        ? "available"
        : "preview",
  });
}
const find = (id) =>
  kits.find((k) => k.id === id) ?? recipes.find((k) => k.id === id);
let pending;
async function inventory() {
  const path = new URL(
    "../../inventory/NexusFactory-Master.json",
    import.meta.url,
  );
  if (path.protocol === "file:")
    return JSON.parse(
      await (await import("node:fs/promises")).readFile(path, "utf8"),
    );
  const res = await fetch(path);
  if (!res.ok) throw Error("Inventory HTTP " + res.status);
  return res.json();
}
function order(nodes) {
  if (!Array.isArray(nodes) || !nodes.length || nodes.length > 32)
    throw Error("Expected 1–32 nodes");
  const table = new Map(),
    busy = new Set(),
    done = new Set(),
    sorted = [];
  for (const n of nodes) {
    if (
      typeof n.id !== "string" ||
      !/^[a-z][\w-]{0,48}$/.test(n.id) ||
      table.has(n.id) ||
      !n.request ||
      n.request.nodes
    )
      throw Error("Invalid, nested or duplicate node");
    table.set(n.id, n);
  }
  function visit(id) {
    if (done.has(id)) return;
    if (!table.has(id) || busy.has(id))
      throw Error("Missing or cyclic node " + id);
    busy.add(id);
    const node = table.get(id);
    for (const ref of Object.values(node.links ?? {})) visit(ref.split(".")[0]);
    busy.delete(id);
    done.add(id);
    sorted.push(node);
  }
  for (const key of table.keys()) visit(key);
  return sorted;
}
const coastalRequirements = [
  "100 years of development",
  "functioning trade economy",
  "connected road network",
  "procedural architecture",
  "skin-tight construction",
];
const coastalOutputs = [
  "simulation",
  "3d-model",
  "factory-recipe",
  "validation-report",
];
function plan(r) {
  if (r.operator) {
    const op = index.find((x) => x.kind === "operator" && x.id === r.operator);
    if (!op) throw Error("Unknown operator " + r.operator);
    if (math.original.some((x) => x.id === op.id) && !r.spec) {
      const goal =
        r.goal ??
        (["jobs", "queue", "allocation", "workload"].includes(op.out)
          ? "production schedule"
          : ["grid", "corridors", "puzzle"].includes(op.out)
            ? "maze"
            : op.out === "landscape"
              ? "forest landscape with trail"
              : "delivery network with trees");
      return { kind: "mini-step", op, spec: mini.parse(goal) };
    }
    const spec = normalize({
      ...r.spec,
      outputs: [op.out],
      jobSource: op.id === "group-duration" ? "loads" : r.spec?.jobSource,
    });
    return { kind: "math-step", spec, ...graph(spec, { [op.out]: op.id }) };
  }
  if (
    r.requirements?.length &&
    !(
      r.kind === "coastal-settlement" ||
      /coastal settlement/i.test(r.goal ?? "")
    )
  )
    throw Error("Translate requirements into explicit inputs or limits");
  if (r.nodes) return { kind: "pipeline", nodes: order(r.nodes) };
  if (r.kitId) {
    const m = find(r.kitId);
    if (!m) throw Error("Unknown generator " + r.kitId);
    if (r.kitVersion !== undefined && r.kitVersion !== m.version)
      throw Error("Incompatible kit version for " + m.id);
    if (
      r.production &&
      (m.producer ?? m).lifecycle &&
      (m.producer ?? m).lifecycle.stage !== "curated"
    )
      throw Error("Production requires a curated version of " + m.id);
    return {
      kind: "generator",
      id: m.id,
      parameters:
        m.parameterSchema ?? m.parameters ?? m.params ?? lookup(m.id)?.example,
    };
  }
  const goal = r.goal ?? "";
  if (r.kind === "coastal-settlement" || /coastal settlement/i.test(goal)) {
    const years = r.years ?? 100;
    const unknown = (r.requirements ?? [])
      .filter(
        (x) =>
          !coastalRequirements.includes(x.toLowerCase()) ||
          (/100 years/i.test(x) && years !== 100),
      )
      .concat((r.outputs ?? []).filter((x) => !coastalOutputs.includes(x)));
    if (unknown.length)
      throw Error("Unresolved requirements: " + unknown.join(", "));
    return {
      kind: "coastal-settlement",
      years,
      steps: ["trade", "population", "prim-xy", "rim-fit", "mesh"],
      scope:
        "Illustrative economy, road tree, modular buildings and sampled roof joints",
    };
  }
  if (r.requirements?.length)
    throw Error("Translate requirements into explicit inputs or limits");
  if (["rim-fit", "plane-contact"].includes(r.kind)) return { kind: r.kind };
  if (r.spec || r.outputs || r.data) {
    const spec = normalize(
      r.spec ??
        (r.outputs
          ? { outputs: r.outputs, bindings: r.bindings, limits: r.limits }
          : parse(goal)),
    );
    return { kind: "math", spec, ...graph(spec) };
  }
  if (r.kind !== "mini") {
    try {
      return { kind: "mini", spec: mini.parse(goal) };
    } catch {}
    const match = kits.find(
      (m) =>
        goal === m.id || goal.toLowerCase() === m.displayName?.toLowerCase(),
    );
    if (match)
      return plan({
        kitId: match.id,
        production: r.production,
        kitVersion: r.kitVersion,
      });
    try {
      const spec = normalize(parse(goal));
      return { kind: "math", spec, ...graph(spec) };
    } catch {}
  }
  return { kind: "mini", spec: mini.parse(goal) };
}
function select(value, path) {
  for (const key of path) {
    if (!value || !Object.hasOwn(value, key))
      throw Error("Missing output " + key);
    value = value[key];
  }
  return value;
}
async function run(r, repair = false) {
  const p = plan(r);
  if (p.kind === "mini-step") return mini.step(p.op.id, p.spec, r.seed ?? 42);
  if (p.kind === "math-step") {
    const out = execute(p, p.spec, r.data ?? {});
    return { ...out, valid: !out.failures };
  }
  if (p.kind === "pipeline") {
    const results = Object.create(null);
    for (const n of p.nodes) {
      const request = structuredClone(n.request);
      if (r.production) request.production = true;
      for (const [key, ref] of Object.entries(n.links ?? {})) {
        if (!/^(data|params|input)\.[a-zA-Z][\w-]*$/.test(key))
          throw Error("Invalid input link");
        const [field, name] = key.split(".");
        const [id, ...path] = ref.split(".");
        const source = results[id];
        if (!source.valid) throw Error("Failed prerequisite " + id);
        (request[field] ??= {})[name] = select(source, path);
      }
      results[n.id] = await run({ seed: r.seed, ...request }, repair);
    }
    return { valid: Object.values(results).every((x) => x.valid), results };
  }
  if (p.kind === "generator") {
    const workflow = lookup(p.id);
    if (workflow) {
      const { product, receipt } = await runWorkflow(workflow, {
        seed: r.seed ?? 42,
        params: r.params ?? {},
        production: r.production === true,
      });
      return {
        product,
        receipt,
        valid: true,
        checks: [{ id: "producer", pass: true }],
      };
    }
    const m = kits.find((x) => x.id === p.id);
    const mod = await import(
      new URL("../../" + m.source.module, import.meta.url)
    );
    const moduleKit = mod[m.source.exportName] ?? mod.default;
    const services = (m.producer ? connect(m, moduleKit) : moduleKit).services;
    let artifact = await services.generate({
      production: r.production === true,
      seed: String(r.seed ?? m.metadata?.environment?.seed ?? 42),
      params: r.params ?? {},
    });
    if (r.numericProfile !== undefined) {
      if (
        r.numericProfile !== "tree-grid-9/1" ||
        m.id !== "factory-object-foliage-tree"
      )
        throw Error("Unsupported numeric profile");
      artifact = mod.portable(artifact);
    }
    if (r.translations) {
      const transforms = Object.entries(r.translations);
      for (const [id, d] of transforms) {
        if (
          !artifact.meshes?.some((x) => x.id === id) ||
          !Array.isArray(d) ||
          d.length !== 3 ||
          !d.every((v) => Number.isFinite(v) && Math.abs(v) <= 10000)
        )
          throw Error("Unknown mesh or invalid XYZ translation");
      }
      const meshes = artifact.meshes.map((m) => {
        const delta = transforms.find(([id]) => m.id === id)?.[1];
        return delta
          ? { ...m, positions: m.positions.map((v, i) => v + delta[i % 3]) }
          : m;
      });
      artifact = createArtifact({
        ...artifact,
        meshes,
        metadata: {
          ...artifact.metadata,
          translations: r.translations,
          originalHash: artifact.deterministicHash,
        },
      });
    }
    const validation = await services.validate(artifact);
    return { artifact, valid: validation.valid, checks: validation.checks };
  }
  if (p.kind === "coastal-settlement") return harbor({ ...r, repair });
  if (p.kind === "plane-contact")
    return { product: alignSupport(r.input), valid: true };
  if (p.kind === "rim-fit") {
    const product = fit({ ...r.input, repair });
    return { product, valid: product.pass };
  }
  const out =
    p.kind === "math"
      ? build(p.spec, r.data ?? {}, { budget: repair ? 64 : (r.budget ?? 24) })
      : mini.run(r.goal, { seed: r.seed, budget: repair ? 24 : r.budget });
  return {
    ...out,
    valid: out.status === "passed",
    checks: out.attempts[out.best].checks,
  };
}
const clone = (x) => JSON.parse(JSON.stringify(x));
// Resolve identities from the same catalog and planner as generation. Keep
// result hashes independent of provenance so old artifacts remain comparable.
function generators(request) {
  const p = plan(request);
  if (p.kind === "pipeline")
    return p.nodes.flatMap((n) => generators(n.request));
  if (p.kind !== "generator") return [];
  const { id, version, contentFingerprint } = find(p.id);
  if (request.kitVersion !== undefined && request.kitVersion !== version)
    throw Error("Incompatible kit version for " + id);
  return [{ id, version, contentFingerprint }];
}

function checkProof(doc, request, identities) {
  if (doc.schemaVersion === "nexusfactory.artifact/1")
    throw Error("Artifact JSON is not a recipe");
  const envelope = "schema" in doc || "result" in doc || "spine" in doc;
  if (envelope) {
    if (doc.schema !== "nexusfactory.recipe/1" || !doc.request)
      throw Error("Unsupported recipe schema");
    if (
      !doc.result ||
      hash(doc.result) !== doc.digest ||
      doc.spine?.recipe !== hash(request) ||
      doc.spine.evidence !== doc.digest ||
      doc.spine.valid !== true
    )
      throw Error("Recipe result or original evidence is inconsistent");
  }
  if ("provenance" in doc) {
    if (
      !doc.digest ||
      !doc.request ||
      hash(doc.provenance) !== hash(identities)
    )
      throw Error("Original kit version or fingerprint unavailable");
    if (
      doc.id &&
      doc.id !== hash({ request, digest: doc.digest, provenance: identities })
    )
      throw Error("Saved recipe identity mismatch");
  }
  return envelope;
}

export function createFactory({ library = new Map() } = {}) {
  return async function invoke(command, input = {}) {
    if (!commands.includes(command)) throw Error("Unknown command");
    const r = clone(input);
    if (command === "observe")
      return {
        commands,
        operators: index.filter((x) => x.kind === "operator").length,
        generators: kits.length,
        workflows: recipes.length,
        inputs: math.inputs,
        outputs: math.outputs,
        inventory: (await (pending ??= inventory())).summary,
        library: [...library.keys()],
      };
    if (command === "discover" || command === "decompose") {
      const master = await (pending ??= inventory());
      const entries = [
        ...index,
        ...master.queue.map((x) => ({
          ...x,
          kind: "work",
          status:
            x.classification === "Investigate" ? "experimental" : "planned",
        })),
      ];
      const q = String(r.query ?? r.goal ?? "").toLowerCase();
      const matches = entries.filter(
        (x) =>
          (!r.status || r.status === x.status) &&
          (!r.stage || x.stage === r.stage) &&
          (!q ||
            [
              x.id,
              x.name,
              x.part,
              x.scope,
              x.mathematics,
              x.description,
              x.out,
              x.family,
            ]
              .join(" ")
              .toLowerCase()
              .includes(q)),
      );
      if (command === "discover") return clone(matches);
      const ids = new Set(r.ids ?? matches.map((x) => x.id));
      for (const x of [...master.queue].reverse())
        if (ids.has(x.id)) for (const d of x.dependencies) ids.add(d);
      const work = master.queue.filter((x) => ids.has(x.id));
      const tasks = [];
      if (r.ids)
        for (const id of r.ids)
          if (!entries.some((x) => x.id === id))
            tasks.push({
              missing: id,
              experiment:
                "Define an input, expected output and counterexample for this missing capability.",
            });
      if (!r.ids && !r.query)
        try {
          plan(r);
        } catch (e) {
          tasks.push({
            goal: r.goal ?? q,
            missing: e.message,
            inputs: r.data ?? r.input,
            requirements: r.requirements ?? [],
            outputs: r.outputs ?? [],
            experiment:
              "Implement a minimal isolated fixture, a failing counterexample and deterministic replay. Submit source for separate review.",
            promotion: "blocked pending tests and authorization",
          });
        }
      return { work, tasks };
    }
    if (r.kind === "work") throw Error("Inventory entries are not executable");
    const request = r.recipeId
      ? library.get(r.recipeId)?.request
      : (r.request ?? r);
    if (!request) throw Error("Unknown local recipe");
    // Check the outer request too when restoring a preview recipe for production.
    if (r.production && request !== r) {
      for (const { id } of generators(request)) {
        const m = find(id);
        if (
          (m?.producer ?? m)?.lifecycle &&
          (m.producer ?? m).lifecycle.stage !== "curated"
        )
          throw Error("Production requires a curated version of " + id);
      }
    }
    if (command === "compose") return plan(request);
    if (command === "export" && r.format && !["glb", "json"].includes(r.format))
      throw Error("Use json or glb");
    if (command === "repair") {
      const corrected = async (req) => {
        if (req.nodes)
          return {
            ...req,
            nodes: await Promise.all(
              req.nodes.map(async (n) => ({
                ...n,
                request: await corrected(n.request),
              })),
            ),
          };
        const kind = plan(req).kind;
        if (kind === "rim-fit" && req.input?.rim && req.input?.target) {
          fit(req.input);
          return { ...req, input: { ...req.input, rim: req.input.target } };
        }
        if (kind === "coastal-settlement") {
          harbor(req);
          return { ...req, offsets: {} };
        }
        return kind === "math" || kind === "mini"
          ? { ...req, budget: kind === "math" ? 64 : 24 }
          : req;
      };
      if (request.nodes) order(request.nodes);
      const fixed = await corrected(request);
      return invoke("generate", fixed);
    }
    const proof = r.recipeId ? library.get(r.recipeId) : r;
    const provenance = generators(request);
    const envelope = checkProof(proof, request, provenance);
    const result = await run(request);
    const digest = hash(clone(result));
    const artifactProof = result.artifact && {
      hash: result.artifact.deterministicHash,
      seed: result.artifact.seed,
      params: result.artifact.params,
    };
    if (
      proof.artifactProof &&
      (!artifactProof || hash(proof.artifactProof) !== hash(artifactProof))
    )
      throw Error("Saved artifact evidence mismatch");
    if ((r.recipeId || envelope || proof.provenance) && proof.digest !== digest)
      throw Error("Saved recipe drifted from its registered digest");
    if (command === "validate")
      return {
        verified: !!proof.provenance && result.valid && proof.digest === digest,
        valid: result.valid && (r.digest === undefined || r.digest === digest),
        digest,
        checks: result.checks,
        expected: r.digest,
      };
    if (command === "register") {
      if (!result.valid || r.digest !== digest)
        throw Error("Registration requires a passing matching replay digest");
      const record = {
        id: hash({ request, digest, provenance }),
        ...(artifactProof ? { artifactProof } : {}),
        provenance,
        request,
        digest,
        version: 1,
      };
      library.set(record.id, clone(record));
      return record;
    }
    if (command === "export") {
      if (!result.valid)
        throw Error("Resolve validation failures before export");
      if (r.format === "glb") {
        if (!result.artifact?.meshes?.length)
          throw Error("Expected a 3D artifact");
        const kit = kits.find((k) => k.id === result.artifact.kitId);
        const module =
          kit &&
          (await import(
            new URL("../../" + kit.source.module, import.meta.url)
          ));
        return exportArtifactGlb(
          module?.prepareGlb?.(result.artifact) ?? result.artifact,
        );
      }
      return {
        schema: "nexusfactory.recipe/1",
        provenance,
        request,
        digest,
        result,
        spine: {
          goal: request.goal ?? request.kitId ?? request.kind ?? "composition",
          recipe: hash(request),
          evidence: digest,
          valid: true,
        },
      };
    }
    return { request, ...result, digest, provenance };
  };
}
export const invoke = createFactory();
