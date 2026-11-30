/** Streaming, bounded production over the existing public Kit contract. */
import { sha256 } from '../foundation/hash.js';
import { deriveSeed } from '../foundation/random.js';

export const VARIANT_RECEIPT_SCHEMA = 'nexusfactory.variant-receipt/1';
const own = (object, name) => Object.hasOwn(object ?? {}, name);
const hashPattern = /^sha256:[a-f0-9]{64}$/i;

function service(kit, name) {
  const fn = kit?.services?.[name];
  if (typeof fn !== 'function') throw new TypeError(`Kit requires ${name}() for batch production.`);
  return fn;
}

/** Content fingerprint excludes seed and request metadata. A duplicate means byte/descriptor-equivalent content, not perceptual equality. */
export function variantContentHash(artifact) {
  if (artifact?.image) return sha256({ image:artifact.image, animation:artifact.metadata?.animation??null });
  if (Array.isArray(artifact?.meshes)) return sha256({meshes:artifact.meshes,materials:artifact.materials??{},textures:artifact.textures??{},timeline:artifact.timeline??[]});
  return artifact.deterministicHash;
}
export function variantReceipt(manifest, artifact, report) {
  if (report?.valid !== true || !Array.isArray(report.checks) || !report.checks.length || !report.checks.every(c => c?.pass === true)) throw new TypeError('Variant must pass Kit validation.');
  if (!manifest?.id || artifact?.kitId !== manifest.id || !hashPattern.test(artifact.deterministicHash ?? '') || typeof artifact.seed !== 'string' || !artifact.seed.trim() || !artifact.params || typeof artifact.params !== 'object' || Array.isArray(artifact.params)) throw new TypeError('Artifact identity, hash, seed or parameters are invalid.');
  return Object.freeze({ schemaVersion: VARIANT_RECEIPT_SCHEMA, kitId: manifest.id, kitVersion: manifest.version ?? null, manifestFingerprint: manifest.contentFingerprint ?? null, seed: artifact.seed, params: structuredClone(artifact.params), artifactHash: artifact.deterministicHash, contentHash: variantContentHash(artifact), statistics: structuredClone(artifact.statistics ?? {}), checksPassed: report.checks.length });
}

/** One candidate at a time; no implicit writes, no visual-quality claims. */
export async function* produceVariants(kit, { seed, params = {}, count = 10, format = null, sourceRevision = null, signal } = {}) {
  if (typeof seed !== 'string' || !seed.trim()) throw new TypeError('A nonempty batch seed is required.');
  if (!Number.isInteger(count) || count < 1 || count > 1000) throw new RangeError('count must be an integer in [1, 1000].');
  if (signal?.aborted) return;
  const describe = service(kit, 'describe'), generate = service(kit, 'generate'), validate = service(kit, 'validate');
  const exporter = format === null ? null : service(kit, 'export');
  const manifest = await describe();
  if (!manifest?.id) throw new TypeError('Kit describe() returned no identity.');
  if (format !== null && !manifest.provides?.includes(`export:${format}`)) throw new RangeError(`Kit does not declare export:${format}.`);
  const seen = new Set();
  for (let i = 0; i < count; i++) {
    if (signal?.aborted) return;
    const candidateSeed = deriveSeed(seed, `variant:${i}`);
    try {
      const artifact = await generate({ seed: candidateSeed, params: structuredClone(params) });
      if (signal?.aborted) return;
      if (artifact?.seed !== candidateSeed) throw new Error('Generator returned a different seed.');
      const validation = await validate(artifact);
      const receipt = variantReceipt(manifest, artifact, validation);
      if (signal?.aborted) return;
      if (seen.has(receipt.contentHash)) { yield { index: i, status: 'duplicate', receipt }; continue; }
      let output = null;
      if (exporter) {
        output = await exporter(artifact, format);
        if (output?.schemaVersion !== 'nexusfactory.export-result/1' || output.format !== format || !output.fileName || !output.mimeType || !(output.bytes instanceof Uint8Array || own(output, 'text'))) throw new Error('Invalid export result.');
      }
      if (signal?.aborted) return;
      seen.add(receipt.contentHash);
      yield { index: i, status: 'validated', receipt: Object.freeze({ ...receipt, sourceRevision }), artifact, validation, export: output };
    } catch (error) {
      if (signal?.aborted) return;
      yield { index: i, status: 'rejected', seed: candidateSeed, error: String(error?.message ?? error) };
    }
  }
}
