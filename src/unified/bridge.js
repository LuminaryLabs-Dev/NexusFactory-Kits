import { openBound, documentFor, registration, guard } from "./contract.js";
// Large typed arrays stay with the provider. The Engine publishes a validated
// content address. Each execution has a private slot for its matching payload.
export async function produceArtifact(
  m,
  kit,
  request,
  doc = documentFor(m),
  parent = false,
) {
  if (
    kit.manifest.id !== m.id ||
    kit.manifest.version !== m.version ||
    kit.manifest.contentFingerprint !== m.contentFingerprint
  )
    throw Error("Wrong provider " + m.id);
  let artifact;
  const session = await openBound(
    m,
    doc,
    async (request) => {
      artifact = await kit.services.generate(request);
      return { id: artifact.kitId, digest: artifact.deterministicHash };
    },
    async (r) =>
      r.id === m.id &&
      /^sha256:[a-f0-9]{64}$/.test(r.digest) &&
      r.digest === artifact.deterministicHash &&
      (await kit.services.validate(artifact)).valid,
    parent,
  );
  const result = await session.produce({ request });
  return { ...result, artifact };
}
export function connect(m, kit) {
  const b = registration(m);
  if (
    b.contentFingerprint !== m.producer?.contentFingerprint ||
    b.lifecycle.stage !== m.producer.lifecycle.stage
  )
    throw Error("Producer revision drift " + m.id);
  const manifest = {
    ...m,
    lifecycle: b.lifecycle,
    metadata: { ...m.metadata, family: b.family, dependencies: b.dependencies },
  };
  const gated =
    (method) =>
    async (r = {}) => {
      guard(m, r);
      return method(r);
    };
  return {
    manifest,
    services: {
      ...kit.services,
      describe: () => structuredClone(manifest),
      document: () => documentFor(m),
      dependencies: () => [],
      generate: gated(async (r) => (await produceArtifact(m, kit, r)).artifact),
      randomize: gated((r) => kit.services.randomize(r)),
      reroll: gated((r) => kit.services.reroll(r)),
    },
  };
}
