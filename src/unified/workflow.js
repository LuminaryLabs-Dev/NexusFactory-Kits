import { openBound, documentFor, guard, engine } from "./contract.js";
import { workflows, encounter, partNames } from "./definitions.js";
import { sha256 } from "../foundation/hash.js";
import { component, layout } from "../portable/components.js";
import { realize } from "../portable/geometry.js";
import { documents, library } from "../portable/library.js";

import { generateFixture } from "../kestrel/fixtures.js";
import { availableOptions, encounterSupplies } from "../encounter.js";
import { staging } from "../staging.js";
import { orbits, position, terrain } from "../solar.js";
import { planet, climate, patch, suppliers } from "../atlas.js";
import { grove, tick } from "../ecology.js";
import { decision, region, districts } from "../frontier.js";
import { catalog, resolve, history } from "../continuum.js";
import { system, investigation } from "../survey.js";
import { produceVariants } from "../production/variants.js";
import { createArtifact } from "../contracts.js";
import { connect } from "./bridge.js";

export const lookup = (id) => workflows.find((w) => w.id === id);
function range(v, a, b) {
  if (!Number.isInteger(v) || v < a || v > b)
    throw RangeError("Expected integer " + a + " to " + b);
  return v;
}
function seedNumber(s) {
  const n = Number(s);
  return Number.isInteger(n) && n >= 0 && n <= 4294967295
    ? n
    : parseInt(sha256(s).slice(7, 15), 16);
}
function json(value) {
  return JSON.parse(
    JSON.stringify(value, (_, v) =>
      ArrayBuffer.isView(v) ? Array.from(v) : v,
    ),
  );
}

// Moving a component does not change its released source. Keep local fitting
// in the existing grammar so old designs render exactly as before.
export async function assembleParts(forms, profile = 2) {
  if (!Array.isArray(forms) || forms.length < 1 || forms.length > 32)
    throw Error("Expected 1–32 forms");
  const pen = layout(range(profile, 1, 3)),
    sources = [];
  for (const token of forms) {
    const id = partNames[token.split(/[:@]/)[0]];
    const source = documents.get(id);
    if (source && source.design.forms[0] === token) {
      const { openPortable } = await import("../portable/adapter.js");
      const session = await openPortable(source);
      const out = await session.produce({
        state: { params: { profile }, parts: [] },
      });
      pen.parts.push(...out.outputs.state.parts);
    } else if (id && lookup(id)) {
      const placement = token.includes("@")
        ? token.split("@")[1].split(",").map(Number)
        : [];
      const { product } = await runWorkflow(lookup(id), {
        params: {
          profile,
          placement,
          repeat: token.split("@")[0].split(":")[1] ?? null,
        },
      });
      pen.parts.push(...product.parts);
    } else component(token, pen);
    sources.push({
      token,
      provider: id ?? "shape-" + token.split(/[:@]/)[0],
      fitted: token.includes("@"),
    });
  }
  return { parts: pen.parts, sources };
}
// Browser and Node implementations of trig functions differ in the last bits.
// Pin coordinates at the new producer boundary. Leave legacy API outputs alone.
function spatialJSON(value) {
  return JSON.parse(
    JSON.stringify(value, (_, v) =>
      typeof v === "number" && !Number.isInteger(v) ? Number(v.toFixed(9)) : v,
    ),
  );
}
async function supply(w, r) {
  const seed = String(r.seed ?? 42),
    n = seedNumber(seed),
    p = { ...w.example, ...r.params };
  const invoke = async (...args) =>
    (await import("../api/index.js")).invoke(...args);
  switch (w.provider) {
    case "part": {
      const pen = layout(range(p.profile, 1, 3));
      if (!Array.isArray(p.placement) || !p.placement.every(Number.isInteger))
        throw Error("Invalid placement");
      const form =
        w.id.slice(5) +
        (p.repeat ? ":" + range(Number(p.repeat), 1, 24) : "") +
        (p.placement.length ? "@" + p.placement.join(",") : "");
      component(form, pen);
      return { form, parts: pen.parts };
    }
    case "assemble": {
      const design = p.objectId ? documents.get(p.objectId)?.design : null;
      if (p.objectId && !design) throw Error("Unknown object");
      const forms = design?.forms ?? p.forms;
      const [width, height, depth] = design?.dimensions ?? [
        p.width,
        p.height,
        p.depth,
      ];
      if (
        ![width, height, depth].every(
          (x) => Number.isFinite(x) && x > 0 && x <= 2000,
        )
      )
        throw Error("Bad dimensions");
      const params = {
        profile: p.profile,
        width,
        height,
        depth,
        finish: range(p.finish ?? 1, 1, 5),
      };
      const { parts, sources } = await assembleParts(forms, p.profile);
      return {
        ...realize({
          design: { family: design?.family ?? "Components", forms },
          parts,
          params,
          seed,
        }),
        sources,
        params,
      };
    }
    case "fixture":
      return generateFixture(p.id, { ...p, seed: n });
    case "world":
      return climate(planet(p.id), range(p.years, 1, 100));
    case "patch":
      return { items: patch(planet(p.id), p.x, p.z) };
    case "form":
      return suppliers[range(p.design, 0, 511)].execute({ age: p.age });
    case "forest":
      return tick(p.state ?? grove(seed, range(p.count, 1, 32)), {
        ...p.event,
        steps: range(p.steps, 1, 100),
      });
    case "behavior":
      return decision(p.role, p.sense, p.memory);
    case "region": {
      const world = {
        ...planet(p.id),
        key: seed + "/" + p.id,
        reality: 0,
        suitability: 1,
      };
      return {
        region: region(world),
        sites: districts(world, (normal) => normal[1] > 0.1),
      };
    }
    case "expedition":
      return history(
        resolve(catalog(seed), p.id, p.reality),
        range(p.years, 1, 100),
      );
    case "survey":
      return {
        system: system(seed, p.id),
        lead: investigation(resolve(catalog(seed), p.id, 0), p.cell),
      };
    case "solar": {
      const { value: world } = orbits.execute({ seed });
      if (!Number.isFinite(p.days)) throw Error("Invalid day");
      return {
        ...world,
        positions: world.bodies.map((b) => position(b, p.days)),
      };
    }
    case "terrain":
      return terrain(seed, range(p.width, 8, 256), range(p.height, 4, 128));
    case "staging":
      return { actors: staging({ ...p, seed }) };
    case "encounter": {
      const supplies = encounterSupplies(p),
        doc = { ...encounter, data: { beats: p.beats } };
      const session = (await engine())
        .createFactoryService((id) => supplies[id])
        .open(doc);
      let state = p.state ?? { choices: [], memory: {} };
      for (const choice of p.choices) {
        const index = state.choices.length,
          zone = p.beats[index]?.zone;
        if (!zone) throw Error("Encounter complete");
        state = (
          await session.produce({
            state,
            choice,
            context: {
              index,
              zone,
              allowed: availableOptions(p.beats, state.choices),
            },
          })
        ).outputs.state;
      }
      return {
        state,
        document: doc,
        options: availableOptions(p.beats, state.choices),
      };
    }
    case "operator": {
      const { inputs } = await invoke("compose", {
        operator: w.id,
        spec: p.spec,
      });
      const data = inputs
        ? Object.fromEntries(inputs.map((k) => [k, p.data[k]]))
        : p.data;
      const out = await invoke("generate", {
        operator: w.id,
        data,
        spec: p.spec,
        seed: n,
      });
      if (!out.valid) throw Error("Operator failed " + w.id);
      return { product: out.product, trace: out.trace };
    }
    case "repair":
    case "recipe": {
      const out = await invoke(
        w.provider === "repair" ? "repair" : "generate",
        {
          kind: w.provider === "repair" ? "coastal-settlement" : w.id,
          seed: n,
          years: p.years,
          offsets: p.offsets,
          input: p.input,
        },
      );
      if (!out.valid) throw Error("Invalid recipe " + w.id);
      if (w.id === "coastal-settlement" || w.provider === "repair") {
        const { request, provenance, digest, artifact, ...rest } = out;
        const portable = {
          ...spatialJSON(rest),
          artifact: createArtifact(spatialJSON(artifact)),
        };
        return { request, provenance, ...portable };
      }
      return out;
    }
    case "pipeline":
      return invoke("generate", {
        nodes: [
          {
            id: "change",
            request: { outputs: ["deltas"], data: { values: p.values } },
          },
          {
            id: "summary",
            request: { outputs: ["mean"], data: {} },
            links: { "data.values": "change.product.deltas" },
          },
        ],
      });
    case "environment": {
      if (!/^[a-z]+$/.test(p.id)) throw Error("Invalid environment");
      const request = {
        kitId: "factory-environment-" + p.id,
        seed,
        params: { spread: p.spread, relief: p.relief },
      };
      const out = await invoke("generate", request);
      if (!out.valid) throw Error("Layout failed");
      return {
        request,
        digest: out.digest,
        layout: out.artifact.metadata.layout,
      };
    }
    case "batch": {
      const { kits } = await import("../catalog.js");
      const m = kits.find((k) => k.id === p.kitId);
      if (
        !m ||
        !m.provides.includes("export:" + p.format) ||
        (m.producer ?? m).lifecycle.stage !== "curated"
      )
        throw Error("Invalid production request");
      const mod = await import(
        new URL("../../" + m.source.module, import.meta.url)
      );
      const kit = m.producer
        ? connect(m, mod[m.source.exportName] ?? mod.default)
        : library.get(m.id);
      const receipts = [];
      for await (const item of produceVariants(kit, {
        seed,
        params: p.params,
        format: p.format,
        count: range(p.count, 1, 100),
      })) {
        if (item.status !== "validated") throw Error(item.error);
        receipts.push(item.receipt);
      }
      return { receipts };
    }
    default:
      return (await import("./special.js")).generateSpecial(w.provider, p, n);
  }
}
export async function runWorkflow(w, r = {}, options = {}) {
  if (!w) throw Error("Unknown workflow");
  if (!options.qualify) guard(w, r);
  if (w.runtime === "node" && typeof process === "undefined")
    throw Error("Requires local Node tools");
  let product, digest;
  const session = await openBound(
    w,
    options.doc ?? documentFor(w),
    async (request) => {
      if (
        !request ||
        typeof request !== "object" ||
        Array.isArray(request) ||
        (request.params != null &&
          (Array.isArray(request.params) || typeof request.params !== "object"))
      )
        throw Error("Expected a request object");
      product = json(await supply(w, request));
      if (w.provider === "form" || w.provider === "forest")
        product = spatialJSON(product);
      if (
        !product ||
        typeof product !== "object" ||
        !Object.keys(product).length ||
        product.valid === false
      )
        throw Error("Empty or invalid " + w.id);
      digest = sha256(product);
      return { id: w.id, digest };
    },
    (out) => out.id === w.id && out.digest === digest,
    options.parent,
  );
  const result = await session.produce({ request: json(r) });
  return { ...result, product };
}
