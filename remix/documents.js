import { sha256 } from "../src/foundation/hash.js";
import { normalizeParameters } from "../src/contracts.js";
import { brief, compileDocument } from "../src/portable/adapter.js";
import { documents } from "../src/portable/library.js";
import { assertVersion, canRun } from "../src/portable/lifecycle.js";
import { kits, recipes } from "../src/catalog.js";
import { getDocument, lookup } from "../src/unified/index.js";
import { profile } from "./discovery.js";
export const schema = "nexusfactory.remix/1";
const sources = new Map([...kits, ...recipes].map((m) => [m.id, m]));
const partIds = new Map(
  [...documents.values()]
    .filter((x) => x.design.helper)
    .map((x) => [x.design.forms[0], x.id]),
);
export const shared = Object.freeze({
  get: (form) => partIds.get(form),
  has: (form) => partIds.has(form),
});
export const vocabulary = [
  ...new Set(
    [...documents.values()].flatMap((x) =>
      x.design.forms.map((f) => f.split(/[:@]/)[0]),
    ),
  ),
].sort();
const nonce = () => crypto.randomUUID().replaceAll("-", "");
const hash = /^sha256:[a-f0-9]{64}$/;
const identity = /^(?:everyday-)?remix-[a-z0-9]{8,32}$/;
export function manifest(id) {
  const m = sources.get(id);
  if (!m || !canRun((m.producer ?? m).lifecycle?.stage))
    throw Error("Unavailable source " + id);
  return structuredClone(m);
}
export function reference(doc) {
  return { id: doc.id, version: doc.version, digest: sha256(doc) };
}
function pins(origin) {
  const m = manifest(origin.id);
  if (sha256(reference(getDocument(m.id))) !== sha256(origin))
    throw Error("Source revision mismatch. Use the original Kits release.");
  return m;
}
export function parseJSON(raw) {
  if (typeof raw !== "string" || raw.length > 2000000)
    throw Error("Expected a JSON document up to 2 MB");
  return JSON.parse(raw, (key, v) => {
    if (
      ["__proto__", "constructor", "prototype"].includes(key) ||
      (typeof v === "number" && !Number.isFinite(v))
    )
      throw Error("Unsupported value in document");
    return v;
  });
}
function request(m, value) {
  const { seed, params } = value;
  if (
    typeof seed !== "string" ||
    !seed.trim() ||
    seed.length > 160 ||
    !params ||
    typeof params !== "object" ||
    Array.isArray(params) ||
    JSON.stringify(params).length > 64000
  )
    throw Error("Check seed and parameters");
  if (!m.provider) {
    const normalized = normalizeParameters(m.parameterSchema, params);
    for (const key of Object.keys(params))
      if (!Object.hasOwn(normalized, key) || params[key] !== normalized[key])
        throw Error("Unsupported or out of range parameter " + key);
    return { seed, params: normalized };
  }
  return { seed, params: structuredClone(params) };
}
function draft(id, version, model) {
  const { origin, parent, title, defaults, forms, privateParts } = model;
  const m = pins(origin),
    structure = documents.has(m.id);
  if (
    !identity.test(id) ||
    id.startsWith("everyday-") !== structure ||
    sources.has(id)
  )
    throw Error("Expected a unique remix ID");
  assertVersion(version);
  if (
    parent &&
    (!identity.test(parent.id) ||
      !hash.test(parent.digest) ||
      parent.id === id ||
      !assertVersion(parent.version))
  )
    throw Error("Invalid parent reference");
  if (typeof title !== "string" || !title.trim() || title.length > 80)
    throw Error("Name the factory in 1–80 characters");
  const studio = {
    schema,
    origin,
    parent: parent ?? null,
    title,
    defaults: request(m, defaults),
  };
  let core,
    children = [];
  if (structure) {
    if (
      !Array.isArray(forms) ||
      forms.length < 1 ||
      forms.length > 32 ||
      forms.some(
        (t) => typeof t !== "string" || t.length > 96 || !t || /\s/.test(t),
      )
    )
      throw Error("Expected 1–32 shape steps");
    const original = documents.get(m.id).design;
    const design = brief(
      [id.slice(9), ...original.dimensions, ...forms].join(" "),
      original.family,
      original.helper ? "Remixes" : original.collection,
      version,
    );
    studio.privateParts = {};
    for (const form of new Set(forms)) {
      const part = privateParts?.[form];
      if (part) {
        const base = documents.get(part.source);
        if (
          !base?.design.helper ||
          !/^part-remix-[a-z0-9]{8,32}$/.test(part.id) ||
          sources.has(part.id) ||
          children.some((c) => c.id === part.id)
        )
          throw Error("Invalid private component");
        const local = brief(
          [part.id.slice(5), ...base.design.dimensions, form].join(" "),
          "Shared",
          "Foundation",
          version,
        );
        studio.privateParts[form] = {
          id: local.id,
          source: base.id,
          digest: sha256(base),
        };
        children.push(compileDocument(local));
      } else if (shared.has(form))
        children.push(structuredClone(documents.get(shared.get(form))));
    }
    core = compileDocument(design, children);
  } else {
    const original = getDocument(m.id);
    core = {
      kind: "producer",
      id,
      version,
      inputs: { request: "object" },
      outputs: { result: "object" },
      steps: [
        {
          id: "source",
          use: m.id,
          version: m.version,
          bind: { request: "input.request" },
        },
      ],
      publish: { result: "source.result" },
      lock: {
        engine: original.lock.engine,
        dependencies: [origin],
        source: original.lock,
      },
    };
    core.fingerprint = sha256(core);
  }
  const body = { ...core, studio, children };
  // compileDocument shares static port descriptors. Detach them and the origin too.
  return structuredClone({ ...body, revision: sha256(body) });
}
// Editing a projection recompiles every step and lock. Importing checks them exactly.
export function verify(doc) {
  if (doc?.studio?.schema !== schema)
    throw Error("Expected a NexusFactory remix");
  const copy = draft(doc.id, doc.version, {
    ...doc.studio,
    forms: doc.design?.forms,
  });
  if (sha256(doc) !== sha256(copy))
    throw Error("Altered document, step or dependency lock");
  return copy;
}
export function duplicate(input, options = {}) {
  const parent = typeof input === "string" ? null : verify(input);
  const m = manifest(parent?.studio.origin.id ?? input);
  const structure = documents.has(m.id);
  const id = (structure ? "everyday-" : "") + "remix-" + nonce();
  const original = parent?.studio;
  return draft(id, "0.1.0", {
    origin: original?.origin ?? reference(getDocument(m.id)),
    parent: parent ? reference(parent) : null,
    title:
      options.title ??
      ("My " + (original?.title ?? m.displayName)).slice(0, 80),
    defaults: {
      seed: String(
        options.seed ??
          original?.defaults.seed ??
          (m.provider ? "42" : m.id + ":001"),
      ),
      params:
        options.params ??
        original?.defaults.params ??
        lookup(m.id)?.example ??
        {},
    },
    forms: parent?.design?.forms ?? documents.get(m.id)?.design.forms,
    privateParts: original?.privateParts,
  });
}
export function edit(input, changes) {
  const doc = verify(input);
  for (const key of Object.keys(changes))
    if (
      !["title", "seed", "params", "forms", "version", "privateParts"].includes(
        key,
      ) ||
      (!doc.design && ["forms", "privateParts"].includes(key))
    )
      throw Error("Unsupported edit " + key);
  const { studio: s } = doc;
  return draft(doc.id, changes.version ?? doc.version, {
    ...s,
    title: changes.title ?? s.title,
    defaults: {
      seed: changes.seed ?? s.defaults.seed,
      params: changes.params ?? s.defaults.params,
    },
    forms: changes.forms ?? doc.design?.forms,
    privateParts: changes.privateParts ?? s.privateParts,
  });
}
export function forkPart(doc, index) {
  const token = doc.design?.forms[index],
    source = shared.get(token);
  if (!source || doc.studio.privateParts[token])
    throw Error("Select a shared part");
  return edit(doc, {
    privateParts: {
      ...doc.studio.privateParts,
      [token]: { source, id: "part-remix-" + nonce() },
    },
  });
}
export function replacePart(doc, index, token) {
  const forms = doc.design?.forms.slice(),
    old = forms?.[index];
  if (!old) throw Error("Choose a component");
  const local = doc.studio.privateParts[old],
    privateParts = { ...doc.studio.privateParts };
  if (local && token !== old) {
    if (forms.includes(token))
      throw Error("Choose a distinct shape for this private component");
    delete privateParts[old];
    privateParts[token] = local;
    for (let i = 0; i < forms.length; i++)
      if (forms[i] === old) forms[i] = token;
  } else forms[index] = token;
  return edit(doc, { forms, privateParts });
}
export const supports = {
  "Four legs": "legs@78,46,78,0,0,0,1",
  Pedestal: "pedestal@74,46,74,0,0,0,1",
  Sled: "sled@84,46,88,0,0,0,1",
  Trestle: "trestle@80,46,88,0,0,0,1",
  Casters: "wheelbase@88,46,88,0,0,0,1",
};
export function seatSupport(doc, style) {
  if (!Object.hasOwn(supports, style)) throw Error("Unknown support");
  const forms = doc.design.forms.slice(),
    i = forms.indexOf("seat");
  if (i >= 0) forms.splice(i, 1, supports[style], "panel@100,9,100,0,44,0,0");
  else {
    const j = forms.findIndex((t) => Object.values(supports).includes(t));
    if (j < 0) throw Error("No seat support");
    forms[j] = supports[style];
  }
  return edit(doc, { forms });
}
export function inspect(input) {
  const doc = typeof input === "string" ? getDocument(input) : verify(input);
  const m = manifest(doc.studio?.origin.id ?? doc.id),
    p = profile(m);
  const forms = doc.design?.forms;
  return {
    ...p,
    forms: forms ?? [],
    steps: doc.steps.map((step, i) => ({
      step: step.id,
      operation: step.use,
      version: step.version,
      token: forms?.[i],
      private: !!doc.studio?.privateParts?.[forms?.[i]],
    })),
    dependencies: doc.lock.dependencies,
    controls: m.parameterSchema ?? [],
    defaults:
      doc.studio?.defaults ??
      request(m, {
        seed: m.provider ? "42" : m.id + ":001",
        params: lookup(m.id)?.example ?? {},
      }),
  };
}
export function recompile(original, edited) {
  const before = verify(original);
  const out = edit(before, {
    title: edited.studio.title,
    seed: edited.studio.defaults.seed,
    params: edited.studio.defaults.params,
    ...(before.design ? { forms: edited.design.forms } : {}),
  });
  const projection = structuredClone(before);
  projection.studio.title = out.studio.title;
  projection.studio.defaults = out.studio.defaults;
  if (before.design) projection.design.forms = out.design.forms;
  if (sha256(projection) !== sha256(edited))
    throw Error(
      "Only edit studio.title, studio.defaults and design.forms. Locks and bindings are compiled.",
    );
  return out;
}
