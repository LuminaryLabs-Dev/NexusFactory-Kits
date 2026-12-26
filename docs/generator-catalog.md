# Generator Catalog

The [0.3.0 inventory](../evidence/0.3.0/README.md) joins 1,069 visual registrations and 108 other producers. Use [the unified guide](unified.md) for the CLI and API.


The 0.2.0 registry contains 49 existing registrations and 1,020 portable producers. See the [everyday catalog and views](../evidence/0.2.0/README.md) and [portable workflow](portable.md). The earlier generator profiles below cover selected original kits.

## Procedural Reef Fish

- Kit: `factory-object-creature-fish`, version `0.1.0`
- Domain: `n:factory:object:creature:aquatic:fish`
- Source: `src/domains/factory/object/creature/aquatic/kits/fish-kit/`
- Output: textured 3D mesh artifact
- Export: embedded-texture GLB or JSON
- Phases: `anatomy → appendages → face → surface → artifact → validate`
- Preview: `mesh-3d`

Primary controls:

| Parameter | Values/default |
| --- | --- |
| `speciesFamily` | oval, torpedo, disc, boxy; default oval |
| `size` | `0–1`, default `0.5` |
| `tailProfile` | forked, fan, rounded; default forked |
| `eyeProfile` | amber, dark; default amber |
| `mouthProfile` | terminal, upturned, nibbler, beak; default terminal |
| `patternType` | bands, spots, mottled, saddles; default bands |
| `palette` | bounded named biological palettes; default azureGold |

Advanced controls cover body proportions, belly and snout form, tail and eye scale, pattern strength, wet clearcoat, iridescence, fin transmission, surface variation, and preview/high quality.

The generator builds anatomical body regions, curved fins and rays, layered eyes and cornea, mouth and gill detail, procedural UV textures, and PBR materials. It does not generate animation, genetics, breeding, AI, or aquarium behavior.

## Raster Fish Generator

- Kit: `factory-texture-fish`, version `0.1.0`
- Domain: `n:factory:texture:subject:fish`
- Output: transparent 64×64 RGBA8 pixel-art image
- Export: PNG or JSON

This remains the lightweight raster subject used by Reef and Aquarium. It is not replaced by the 3D fish kit.

## Procedural Broadleaf Tree

- Kit: `factory-object-foliage-tree`, version `0.2.0`
- Output: wood and foliage mesh artifact
- Export: GLB or JSON
- Phases: `growth → bezier → wood → foliage → artifact → validate`

## Windup Ballista Turret

- Kit: `factory-object-weapon-ballista`, version `0.1.0`
- Output: mesh artifact with timeline metadata
- Export: GLB or JSON

Timeline tracks remain metadata; current GLB export does not encode animations.

## Coral Generator

- Kit: `factory-texture-coral`, version `0.3.0`
- Output: transparent 96×96 RGBA8 image
- Export: PNG or JSON
- Species: Staghorn, Elkhorn, Brain, Pillar, Lettuce, Sea Fan, and Sea Rod
- Shared controls: species, palette, size, density, asymmetry, and highlight
- Visual contract: one five-color nearest-neighbor pixel-art language with a separate growth grammar, silhouette, base, and surface-detail treatment for every species

Artifacts record the resolved morphology, design profile, feature count, tip count, detail-mask coverage, silhouette fill, and silhouette aspect. Validation checks image structure, transparency, occupancy, connectivity, palette depth, species identity, design profile, generated features, and surface detail.

## Aquatic Flora Generator

- Kit: `factory-texture-aquatic-flora`, version `0.2.0`
- Output: transparent 64×64 RGBA8 image
- Export: PNG or JSON
- Styles: Seagrass, Kelp, Branching, and Tuft
- Shared controls: style, palette, size, density, and sway
- Visual contract: connected rooted pixel-art silhouettes with a separate blade, broad-leaf, forked-thicket, or radial-rosette grammar for each style

Artifacts retain design profile, feature counts, occupied bounds, palette depth, and deterministic identity. Validation checks connectivity, style identity, feature presence, palette depth, dimensions, occupancy, and minimum height response.

## Reef Generator

- Kit: `factory-scene-aquatic-reef`, version `0.1.0`
- Output: opaque 128×128 open-water reef scene
- Export: PNG or JSON
- Phases: terrain, environment, population, placement, subjects, effects, compose, artifact, validate
- Composition metadata: `reef`

## Aquarium Generator

- Kit: `factory-scene-aquatic-aquarium`, version `0.1.0`
- Output: opaque 128×128 framed aquarium scene
- Export: PNG or JSON
- Phases: same nine aquatic phases
- Composition metadata: `aquarium`

## Example

```js
import { creatureFishKit } from "./src/index.js";

const request = {
  seed: "catalog-fish-001",
  params: { speciesFamily: "disc", tailProfile: "fan", patternType: "spots" }
};

const artifact = creatureFishKit.services.generate(request);
const report = creatureFishKit.services.validate(artifact);
if (!report.valid) throw new Error("Generated artifact is invalid");
const output = creatureFishKit.services.export(artifact, "glb");
```

## Horror generation family

The public registry also includes `factory-object-creature-horror`, `factory-object-structure-liminal`, and `factory-material-procedural-distressed`. See [horror factories](horror-factories.md) for seed/parameter contracts, mesh roles, coordinate systems, exports, inspection harness and explicit visual-validation boundaries.
