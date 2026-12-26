import { createSculptKit } from "../foundation/sculpt-kit.js";
import { sha256 } from "../foundation/hash.js";
import { normalizeParameters } from "../contracts.js";
import { component, layout } from "./components.js";
import { realize } from "./geometry.js";
import { assertVersion, canRun, verifyHistory } from "./lifecycle.js";
import { sourceDigest } from "./sources.js";

export const engine = "e092cc47bbd3c4856f3dbf2e020685f5f8dc4de1";
const url =
  typeof process === "object" && process.versions?.node
    ? "nexusengine/domains/factory"
    : "https://cdn.jsdelivr.net/gh/LuminaryLabs-Dev/NexusEngine@" +
      engine +
      "/src/core-domains/factory/services.js";
const ports = { inputs: { state: "object" }, outputs: { state: "object" } };
const version = "1.0.0";
export function brief(
  row,
  family = "Shared",
  collection = "Foundation",
  v = version,
) {
  const [slug, ...tokens] = row.trim().split(/\s+/);
  const dimensions = tokens.splice(0, 3).map(Number),
    forms = tokens;
  const helper = collection === "Foundation";
  if (
    !/^[a-z][a-z0-9-]{1,65}$/i.test(slug) ||
    dimensions.length !== 3 ||
    !dimensions.every((n) => n >= 0.05 && n <= 2000) ||
    !forms.length ||
    forms.length > 32
  )
    throw Error("Invalid brief " + row);
  for (const op of forms) {
    component(op, layout(2));
  }
  const id = (helper ? "part-" : "everyday-") + slug.toLowerCase();
  return {
    id,
    title: slug[0].toUpperCase() + slug.slice(1).replaceAll("-", " "),
    version: assertVersion(v),
    helper,
    collection,
    family,
    dimensions,
    forms,
  };
}
const raw = (op) =>
  "shape-" + op.replace(":", "-").replace("@", "_fit_").replaceAll(",", "_");
export function compileDocument(design, children = []) {
  const { id, version: v, forms } = design;
  const steps = forms.map((op, i) => {
    const child = children.find((c) => c.design.forms[0] === op);
    return {
      id: "p" + i,
      use: child?.id ?? raw(op),
      version: child?.version ?? version,
      bind: { state: (i ? "p" + (i - 1) : "input") + ".state" },
    };
  });
  const lock = {
    engine,
    sourceDigest,
    dependencies: children.map((c) => ({
      id: c.id,
      version: c.version,
      digest: sha256(c),
    })),
  };
  return {
    kind: "producer",
    id,
    version: v,
    ...ports,
    steps,
    publish: { state: steps.at(-1).id + ".state" },
    design,
    lock,
    fingerprint: sha256({ design, lock }),
  };
}
export async function openPortable(document, children = [], parent = false) {
  const checkDesign = (d) => {
    const row = [
      d.title.replaceAll(" ", "-"),
      ...d.dimensions,
      ...d.forms,
    ].join(" ");
    if (sha256(brief(row, d.family, d.collection, d.version)) !== sha256(d))
      throw Error("Invalid portable brief " + d.id);
  };
  checkDesign(document.design);
  for (const child of children) checkDesign(child.design);
  const expected = compileDocument(document.design, children);
  for (const child of document.lock.dependencies) {
    const found = children.find((c) => c.id === child.id);
    if (
      !found ||
      sha256(found) !== child.digest ||
      found.version !== child.version ||
      sha256(compileDocument(found.design)) !== child.digest
    )
      throw Error("Missing or stale producer " + child.id);
  }
  if (sha256(expected) !== sha256(document))
    throw Error("Producer lock mismatch " + document.id);
  const ops = new Map(children.map((c) => [c.id, c]));
  for (const op of document.design.forms) {
    const id = raw(op);
    ops.set(id, {
      id,
      version,
      fingerprint: sourceDigest,
      ...ports,
      execute({ state }) {
        const pen = layout(state.params.profile);
        if (
          ![1, 2, 3].includes(state.params?.profile) ||
          !Array.isArray(state.parts) ||
          state.parts.length > 4096
        )
          throw Error("Invalid component state");
        component(op, pen);
        return { state: { ...state, parts: [...state.parts, ...pen.parts] } };
      },
    });
  }
  const { createFactoryService } = await import(url);
  const service = createFactoryService((id) => ops.get(id));
  if (parent) {
    ops.set(document.id, document);
    return service.open({
      kind: "producer",
      id: "assembly",
      version,
      ...ports,
      steps: [
        {
          id: "item",
          use: document.id,
          version: document.version,
          bind: { state: "input.state" },
        },
      ],
      publish: { state: "item.state" },
    });
  }
  return service.openDocument(JSON.stringify(document));
}
function fields(design) {
  const dims = ["width", "height", "depth"].map((id, i) => {
    const d = design.dimensions[i];
    return {
      id,
      label: id + " (cm)",
      type: "number",
      default: d,
      minimum: d * 0.6,
      maximum: d * 1.4,
      step: d / 100,
    };
  });
  return [
    ...dims,
    {
      id: "profile",
      label: "Edge / form profile",
      type: "integer",
      minimum: 1,
      default: 2,
      maximum: 3,
      step: 1,
    },
    {
      id: "finish",
      label: "Finish palette",
      type: "integer",
      minimum: 1,
      default: 1,
      maximum: 5,
      step: 1,
    },
  ];
}
export function portableKit(document, children = [], review) {
  const design = document.design;
  const { id, title, version, collection, family, helper, forms } = design;
  const dependencies = children.map((c) => c.id);
  const schema = fields(design);
  let session;
  const base = createSculptKit(
    {
      id,
      version,
      displayName: title,
      domainPath: "n:factory:object:prop",
      requires: [
        "factory:object:prop",
        ...dependencies.map((id) => "producer:" + id),
      ],
      provides: helper ? ["producer:" + id] : [],
      source: {
        module: "./src/portable/entries.js",
        exportName: id.replaceAll("-", "_"),
      },
      editor: { category: family, tags: [family, collection, ...forms] },
      parameterSchema: schema,
      metadata: {
        owner: "LuminaryLabs",
        producer: document.fingerprint,
        collection,
        family,
        helper,
        dependencies,
        units: "cm",
        engine,
      },
    },
    async ({ params, seed }) => {
      const s = (await (session ??= openPortable(document, children))).fork();
      const { outputs, receipt } = await s.produce({
        state: { params, seed, parts: [] },
      });
      const result = realize({
        design,
        seed,
        params,
        parts: outputs.state.parts,
      });
      result.metadata = {
        ...result.metadata,
        asset_id: id,
        producer: document.fingerprint,
        receipt,
      };
      return result;
    },
  );
  const lifecycle = review
    ? verifyHistory(base.manifest, review)
    : { stage: "scaffolded" };
  const stage = lifecycle.stage;
  const last = lifecycle.history?.at(-1)?.evidence;
  const manifest = Object.freeze({
    ...base.manifest,
    lifecycle: {
      stage,
      evidence: last?.evidence ?? null,
      review: last?.reason ?? null,
      limitations:
        "Stylized static prop. No rigging, physics or moving mechanisms.",
    },
  });
  function check(req) {
    if (!canRun(stage)) throw Error(id + " is " + stage);
    if (req.production && stage !== "curated")
      throw Error("Production requires a curated version of " + id);
    const params = req.params ?? {};
    if (typeof params !== "object" || Array.isArray(params))
      throw Error("Expected parameter object");
    const normalized = normalizeParameters(schema, params);
    for (const key of Object.keys(params))
      if (!Object.hasOwn(normalized, key) || normalized[key] !== params[key])
        throw RangeError(
          "Unsupported or out-of-range parameter " + key + " for " + id,
        );
  }
  const run =
    (method) =>
    async (req = {}) => {
      check(req);
      return base.services[method]({ ...req, seed: req.seed ?? id });
    };
  return Object.freeze({
    manifest,
    services: Object.freeze({
      ...base.services,
      generate: run("generate"),
      randomize: run("randomize"),
      reroll: run("reroll"),
      describe: () => structuredClone(manifest),
      document: () => structuredClone(document),
      dependencies: () => structuredClone(children),
    }),
  });
}
