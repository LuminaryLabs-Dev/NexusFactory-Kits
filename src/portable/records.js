// Each index row holds one version-specific technical proof. Review decisions
// pin those hashes separately so that refreshing a proof cannot grant approval.
import { proofs } from "./proofs.js";
import { decisions } from "./decisions.js";
import { overrides } from "./extensions.js";
export function recordFor(manifest) {
  const { id, version, contentFingerprint: fingerprint } = manifest;
  if (Object.hasOwn(overrides, id)) return overrides[id];
  const proof = proofs[id];
  // A changed implementation has no promotion history until it is requalified.
  if (!proof || proof[0] !== fingerprint) return null;
  const [, example, digest, ...glbs] = proof;
  if (
    glbs.length !== 3 ||
    new Set(glbs).size !== 3 ||
    ![digest, ...glbs].every((s) => /^[0-9a-f]{64}$/.test(s))
  )
    throw Error("Stale or incomplete proof " + id);
  const evidence = {
    id,
    version,
    fingerprint,
    contract: manifest.metadata.producer,
    example,
    parameters: digest,
    invalidInput: digest,
    parent: digest,
    replay: digest,
    geometry: digest,
    export: digest,
    reopened: digest,
    distinct: digest,
    configurations: glbs,
    evidence: "sha256:" + digest,
  };
  const decision = decisions[id];
  if (!decision || decision.digest !== digest)
    return { stage: "validated", evidence };
  if (!decision.views || !decision.reason) throw Error("Stale review " + id);
  Object.assign(evidence, decision, {
    limitations: "Static stylized mesh only",
  });
  return {
    stage: decision.decision === "accept" ? "curated" : "in-review",
    evidence,
  };
}
