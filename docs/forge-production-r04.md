# R04 — Reproducible campaign production

The campaign API composes existing manifest-owned generators. It does not replace the procedural domains or move rendering into Kits. A campaign recipe declares a nonempty seed and up to 10,000 attempts across one or more jobs. Jobs have unique safe IDs, Kit identity, declared export format, count, fixed parameters and explicitly varied parameter IDs. Defaults and ranges come from the manifest. The random stream is deterministic. Content hashes (excluding seed/request metadata) suppress exact duplicate artifacts across the campaign. Validation and export are performed by the real Kit; duplicate and rejected attempts remain in the journal.

## Generate and resume

```sh
npm run registry:build
npm run produce:campaign -- --recipe recipes/forge-r04-2000.json --out ./production-r04
npm run produce:campaign -- --recipe recipes/forge-r04-2000.json --out ./production-r04 --resume
```

Each successful export and its receipt are written atomically; the receipt is the commit boundary. Resume verifies the plan, actual executable source SHA-256, registry integrity, every previously committed export hash and uniqueness. The same source and recipe are required. A lock prevents concurrent writers; interrupt with Ctrl-C to release the lock and write a summary. After an abrupt host crash, inspect the recorded PID, ensure no producer remains, preserve the output directory, and remove only its stale `.production.lock` before resuming. Uncommitted partial files are not accepted. Count means attempted candidates, not guaranteed unique or artist-approved assets.

## Review and release

The optional independent reviewer requires Python 3.10+, Pillow and NumPy. It reopens actual PNGs and GLBs, verifies hashes and binary geometry, checks finite values and index ranges, decodes embedded textures, and produces a paginated gallery plus JSON review index. For mesh thumbnails run the separate Studio WGPU renderer documented in Studio's `docs/nexus-engine-r04.md` first.

```sh
python scripts/review-campaign.py ./production-r04 --out ./review-r04 --mesh-previews ../mesh-review-r04
```

Visual approval is a separate explicit human decision, never inferred from valid geometry, pixels or a successful export. To release a shortlist, supply a JSON document with schemaVersion `nexusfactory.art-selection/1`, the exact `planHash`, `reviewer` and `items` of `{id, decision:"approved", artifactHash, exportSha256}` from the verified review. The selected export must have a preview and match both the journal and reviewer record. This operation copies the exact approved bytes; it never regenerates or silently substitutes them.

```sh
node scripts/export-reviewed.mjs --campaign ./production-r04 --review ./review-r04/review.json --selection ./approved.json --out ./approved-assets
```

The supplied 2,000-attempt recipe covers all 13 currently registered Apps. It deliberately preserves nominal mesh dimensions and varies supported design parameters. Footstep Impact runs eight distinct 256-pixel mask families; the Magic VFX job uses one-shot formations to preserve the animation contract. Perceptual uniqueness, material polish, consistent style, gameplay suitability, IP/license checks and commercial release approval remain separate gates.
