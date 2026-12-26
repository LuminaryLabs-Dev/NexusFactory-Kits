// The implementation fingerprint is independent of a review decision.
export const stages = Object.freeze([
  "scaffolded",
  "prototyped",
  "functional",
  "composable",
  "validated",
  "in-review",
  "curated",
  "deprecated",
  "archived",
]);
export const requirements = Object.freeze({
  scaffolded: ["contract"],
  prototyped: ["example"],
  functional: ["parameters", "invalidInput"],
  composable: ["parent", "replay"],
  validated: ["geometry", "export", "reopened", "distinct"],
  "in-review": ["views", "limitations"],
  curated: ["reviewer", "decision", "evidence"],
  deprecated: ["replacement", "migration"],
  archived: ["archive"],
});
const semver = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/;
export function assertVersion(v) {
  if (!semver.test(v)) throw Error("Expected semantic version");
  return v;
}
export function canRun(stage) {
  return (
    stage == null ||
    [
      "prototyped",
      "functional",
      "composable",
      "validated",
      "in-review",
      "curated",
      "deprecated",
    ].includes(stage)
  );
}
export function promote(manifest, prior, next, evidence) {
  const { id, version, contentFingerprint: fingerprint } = manifest;
  assertVersion(version);
  const matches = (r) =>
    r?.id === id && r.version === version && r.fingerprint === fingerprint;
  if (!matches(evidence) || (prior && !matches(prior)))
    throw Error("Stale or foreign evidence");
  const i = prior ? stages.indexOf(prior.stage) : -1;
  if ((prior && i < 0) || !next || stages[i + 1] !== next)
    throw Error("Cannot skip a stage");
  for (const field of requirements[next]) {
    const v = evidence[field];
    if (!(v === true || (typeof v === "string" && v.trim())))
      throw Error("Missing " + field);
  }
  if (
    next === "validated" &&
    (!Array.isArray(evidence.configurations) ||
      evidence.configurations.length !== 3 ||
      new Set(evidence.configurations).size !== 3 ||
      !evidence.configurations.every((v) => /^[a-f0-9]{64}$/.test(v)))
  )
    throw Error("Three different reviewed GLB hashes required");
  if (
    next === "curated" &&
    (!evidence.reason?.trim() ||
      !evidence.reviewer?.trim() ||
      !evidence.evidence?.trim())
  )
    throw Error("A reason, reviewer and evidence are required");
  if (next === "curated" && evidence.decision !== "accept")
    throw Error("Review has not accepted this revision");
  return {
    id,
    version,
    fingerprint,
    stage: next,
    history: [...(prior?.history ?? []), { stage: next, evidence }],
  };
}
export function verifyHistory(manifest, record) {
  let last = null;
  for (const event of record.history)
    last = promote(manifest, last, event.stage, event.evidence);
  if (
    !last ||
    ["id", "version", "fingerprint", "stage"].some((k) => last[k] !== record[k])
  )
    throw Error("Invalid lifecycle history");
  return last;
}
export function impact(manifests, root) {
  const seen = new Set([root]);
  for (const id of seen)
    for (const m of manifests)
      if (m.metadata?.dependencies?.includes(id)) seen.add(m.id);
  return [...seen].slice(1);
}
export function checkGraph(manifests) {
  const map = new Map(manifests.map((m) => [m.id, m])),
    done = new Set(),
    visiting = new Set();
  function walk(id) {
    if (done.has(id)) return;
    if (visiting.has(id)) throw Error("Dependency cycle at " + id);
    const m = map.get(id);
    if (!m) throw Error("Missing producer " + id);
    visiting.add(id);
    for (const child of m.metadata?.dependencies ?? []) {
      walk(child);
      if (
        m.lifecycle?.stage === "curated" &&
        map.get(child).lifecycle?.stage !== "curated"
      )
        throw Error("Unqualified dependency " + child);
    }
    visiting.delete(id);
    done.add(id);
  }
  for (const id of map.keys()) walk(id);
}
