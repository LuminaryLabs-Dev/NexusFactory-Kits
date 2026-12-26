import { sha256 } from "../foundation/hash.js";
import { promote, stages, canRun } from "../portable/lifecycle.js";
import { pins } from "./pins.js";
import { evidence } from "./evidence.js";
import { decisions } from "./decisions.js";
import { nativeInfo } from "./definitions.js";
export const revision = "e092cc47bbd3c4856f3dbf2e020685f5f8dc4de1";
export const engineURL =
  "https://cdn.jsdelivr.net/gh/LuminaryLabs-Dev/NexusEngine@" +
  revision +
  "/src/core-domains/factory/services.js";
export function engine() {
  return import(
    typeof process === "object" && process.versions?.node
      ? "nexusengine/domains/factory"
      : engineURL
  );
}
export function describe(m) {
  if (m.provider) return m;
  const [family, editor] = nativeInfo(m);
  return {
    id: m.id,
    displayName: m.displayName,
    version: m.version,
    provider: "native",
    family,
    editor,
    example: { params: {} },
    runtime: "universal",
    dependencies: [
      ...(m.metadata?.dependencies ?? []),
      ...m.requires
        .filter((t) => t.startsWith("vehicle:kestrel:"))
        .map((t) => "factory-object-vehicle-kestrel-" + t.split(":")[2]),
    ],
    source: m.source,
    identity: m.contentFingerprint,
  };
}
export function documentFor(m) {
  const d = describe(m),
    { id, version, provider } = d;
  const lock = {
    engine: revision,
    provider: pins[id],
    identity: d.identity ?? sha256(d),
    dependencies: d.dependencies.map((id) => ({ id, pin: pins[id] })),
  };
  if (!lock.provider || lock.dependencies.some((x) => !x.pin))
    throw Error("Unresolved source lock for " + id);
  const doc = {
    id,
    version,
    kind: "producer",
    inputs: { request: "object" },
    outputs: { result: "object" },
    steps: [
      {
        id: "generate",
        use: "supply-" + id,
        version,
        bind: { request: "input.request" },
      },
      {
        id: "check",
        use: "check-" + id,
        version,
        bind: { result: "generate.result" },
      },
    ],
    publish: { result: "check.result" },
    lock,
  };
  return { ...doc, fingerprint: sha256(doc) };
}
export function history(m) {
  const doc = documentFor(m),
    { id, version, fingerprint } = doc;
  const base = { id, version, contentFingerprint: fingerprint };
  const sample = evidence[id];
  if (sample && sample.fingerprint !== fingerprint)
    throw Error("Stale qualification " + id);
  const decision = decisions[id];
  if (decision && (!sample || decision.digest !== sha256(sample)))
    throw Error("Stale decision " + id);
  const record = {
    id,
    version,
    fingerprint,
    contract: fingerprint,
    ...sample,
    evidence: sample ? sha256(sample) : null,
    ...decision,
  };
  if (sample?.stage && !stages.slice(1, 7).includes(sample.stage))
    throw Error("Invalid evidence stage " + id);
  let last = null;
  for (const stage of stages.slice(
    0,
    decision?.archive
      ? 9
      : decision?.replacement
        ? 8
        : decision
          ? 7
          : sample
            ? stages.indexOf(sample.stage ?? "validated") + 1
            : 1,
  ))
    last = promote(base, last, stage, record);
  return last;
}
export function registration(m) {
  const d = describe(m),
    h = history(m),
    s = h.history.at(-1).evidence;
  return {
    id: d.id,
    version: d.version,
    displayName: d.displayName,
    owner: "LuminaryLabs",
    family: d.family,
    editor: d.editor,
    runtime: d.runtime,
    provider: d.provider,
    dependencies: d.dependencies,
    contentFingerprint: h.fingerprint,
    path: "factories/" + d.id + "/" + d.version + "/factory.nexus",
    lifecycle: {
      stage: h.stage,
      evidence: s.evidence,
      review: s.reason ?? null,
      limitations: s.limitations ?? "Technical preview",
    },
  };
}
export function guard(m, request) {
  const h = history(m);
  if (!canRun(h.stage) || (request.production && h.stage !== "curated"))
    throw Error("Unavailable factory " + m.id + " at " + h.stage);
  if (request.kitVersion !== undefined && request.kitVersion !== m.version)
    throw Error("Incompatible kit version for " + m.id);
}
export async function openBound(
  m,
  document,
  generate,
  validate,
  parent = false,
) {
  const expected = documentFor(m);
  if (sha256(document) !== sha256(expected))
    throw Error("Producer lock mismatch " + m.id);
  const { createFactoryService } = await engine();
  const { id, version, fingerprint } = expected;
  const result = { result: "object" },
    input = { request: "object" };
  const operations = new Map([
    [id, expected],
    [
      "supply-" + id,
      {
        id: "supply-" + id,
        version,
        inputs: input,
        outputs: result,
        fingerprint,
        async execute({ request }) {
          return { result: await generate(request) };
        },
      },
    ],
    [
      "check-" + id,
      {
        id: "check-" + id,
        version,
        inputs: result,
        outputs: result,
        fingerprint,
        async execute({ result }) {
          if (!(await validate(result)))
            throw Error("Provider validation failed " + id);
          return { result };
        },
      },
    ],
  ]);
  return createFactoryService((k) => operations.get(k)).openDocument(
    JSON.stringify(
      parent
        ? {
            kind: "producer",
            id: "composition",
            version,
            inputs: input,
            outputs: result,
            steps: [
              {
                id: "child",
                use: id,
                version,
                bind: { request: "input.request" },
              },
            ],
            publish: { result: "child.result" },
          }
        : document,
    ),
  );
}
