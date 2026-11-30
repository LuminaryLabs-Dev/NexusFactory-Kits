# Forge R03 — procedural batch production

`produceVariants(kit, { seed, params, count, format, sourceRevision, signal })` streams one deterministic candidate at a time using the existing Kit service contract. It returns validated, duplicate or rejected outcomes. Count is restricted to 1–1,000. Cancellation is cooperative between operations. Content deduplication is based on the image or mesh/material/texture/timeline descriptor, excluding request seed and parameters; this is not perceptual uniqueness. The caller owns storage, visual review and promotion.

## Footstep Impact

`factory-vfx-footstep-impact` generates eight alpha-mask families and a 4×2 particle atlas at selectable mask resolutions 128, 256, 512 and 1024. PNG and JSON exports use the existing artifact contract. The atlas includes seven material recipes and six impact effect profiles with 16 layers, in top-left UV coordinates. These are procedural source images and recipes, not native Unity materials, prefabs or a simulated particle renderer.

```sh
npm run validate
node scripts/produce-batch.mjs --kit factory-vfx-footstep-impact --seed footstep-001 --count 100 --format png --out /path/to/new-output --params '{"mask":"DustEroded","resolution":"128"}'
```

The output directory must not already exist. Each successful export has a SHA-256 and actual validation report in receipts.json. The CLI checks that the loaded Kit fingerprint agrees with the generated registry. A caller-supplied sourceRevision is only a provenance label; a registry fingerprint does not identify an immutable commit. Inspect and approve art before delivery.

R03 focused evidence: 100/100 128×128 RGBA exports across eight mask families; independent decoding and file/pixel hashes matched, all distinct. Representative DustEroded passed all four sizes; 128-mask atlas tile equivalence tested. Full repository suite and live registry qualification remain required before promotion.
