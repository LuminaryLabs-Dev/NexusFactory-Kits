# NexusFactory-Kits

## 0.4.0 · Discover and remix

[Find a model and duplicate its factory](docs/remix.md) in [Studio](https://luminarylabs-dev.github.io/NexusFactory-Studio/) or run `npm run remix -- find "dining chair"`. Save independent versions, compare changes, validate and prepare a review file. The additive `/remix` export keeps the original JS and transport APIs intact. [Release evidence](evidence/0.4.0/README.md).

## 0.3.0 · Unified factory library

Search [1,177 registered producers](evidence/0.3.0/README.md) in [Studio](https://luminarylabs-dev.github.io/NexusFactory-Studio/), through the existing API, CLI and MCP transports or with the Codex plugin. [Use, compose and move a producer](docs/unified.md). Studio ships a pinned release and can select another trusted registry.


NexusFactory-Kits is the registry-driven procedural generation library behind NexusFactory. It owns generator semantics, deterministic inputs, artifacts, validation, exports, and the domain/capability graph. [NexusFactory-Studio](https://github.com/LuminaryLabs-Dev/NexusFactory-Studio) owns the generic browser UI that discovers and invokes these kits.

The repository is active and experimental. `main` is the live registry channel available in Studio settings.

## Everyday objects in 0.2.0

[Browse 1,000 objects in 25 families and 20 shared producers](evidence/0.2.0/README.md). Open a matched view, follow a versioned `.nexus` link, or search the same ID in Studio. The previous 49 JavaScript kits remain registered. [Portable factories](docs/portable.md) explains the nine stages, pinned packages, Codex plugin, SDK, qualification and rollback.

```sh
npm run portable -- discover chair curated
npm run portable -- pack everyday-dining-chair .nexusfactory/packages
```

The review scope covers stylized static props. Each version has three export hashes and a matched AI visual review. Project art direction, physics and final scene acceptance remain separate.

## Requirements

- Node.js 20 or newer
- Git when cloning the repository

The project uses native ECMAScript modules and a locked NexusEngine dependency. No transpilation step is required. Offline 3D export tools use the pinned `three` development dependency.

## Quick start

```bash
git clone https://github.com/LuminaryLabs-Dev/NexusFactory-Kits.git
cd NexusFactory-Kits
npm ci --ignore-scripts
npm run validate
npm run demo
```

## Public generators

| Generator | Kit ID | Output | Version |
| --- | --- | --- | --- |
| Magic Effect Generator | `factory-vfx-magic-effect` | 32×32 animated VFX, PNG/atlas/JSON | `0.2.0` |
| Procedural Horror Entities | `factory-object-creature-horror` | Sculpted mesh; GLB or JSON | `0.1.0` |
| Liminal Corridor Architecture | `factory-object-structure-liminal` | Corridor mesh; GLB or JSON | `0.1.0` |
| Distressed Architectural Surfaces | `factory-material-procedural-distressed` | PBR vertex-color swatch; GLB or JSON | `0.1.0` |
| Windup Ballista Turret | `factory-object-weapon-ballista` | Mesh artifact; GLB or JSON | `0.1.0` |
| Procedural Broadleaf Tree | `factory-object-foliage-tree` | Mesh artifact; GLB or JSON | `0.2.0` |
| Procedural Reef Fish | `factory-object-creature-fish` | Textured mesh artifact; GLB or JSON | `0.1.0` |
| Coral Generator | `factory-texture-coral` | 96×96 RGBA image; PNG or JSON | `0.3.0` |
| Fish Generator | `factory-texture-fish` | 64×64 pixel-art image; PNG or JSON | `0.1.0` |
| Aquatic Flora Generator | `factory-texture-aquatic-flora` | 64×64 RGBA image; PNG or JSON | `0.2.0` |
| Reef Generator | `factory-scene-aquatic-reef` | 128×128 RGBA scene; PNG or JSON | `0.1.0` |
| Aquarium Generator | `factory-scene-aquatic-aquarium` | 128×128 RGBA scene; PNG or JSON | `0.1.0` |

The two fish kits are intentionally separate: `factory-texture-fish` remains the raster subject used by pixel-art scene kits, while `factory-object-creature-fish` produces a reusable PBR 3D asset.

## Relics of Jotunheim factories

Six new registry kits cover the escarpment, cave, ten-level summit, switchbacks, terrain assembly and old-growth trees. See the [Relics factory ports](docs/relics-factory-ports.md) for reuse, source-only geometry ports and the mesh-to-SDF utility.

## Horror factories

Three browser-safe factories generate six sculpted creature grammars, modular liminal corridors, and distressed surface color fields. Read [the integration and harness contract](docs/horror-factories.md). Generated geometry exposes animation roles; consumers own animation and gameplay. Static exports are not animated or production-certified.

## Procedural Reef Fish

```js
import { creatureFishKit } from "./src/index.js";

const artifact = creatureFishKit.services.generate({
  seed: "reef-fish-001",
  params: {
    speciesFamily: "oval",
    tailProfile: "forked",
    patternType: "bands",
    palette: "azureGold",
    quality: "preview"
  }
});

const validation = creatureFishKit.services.validate(artifact);
if (!validation.valid) throw new Error("Generated fish is invalid");
const output = creatureFishKit.services.export(artifact, "glb");
```

The kit executes:

```text
anatomy → appendages → face → surface → artifact → validate
```

Artifacts can contain UVs, tangents, vertex colors, embedded RGBA textures, transparent meshes, and extended PBR materials. GLB export embeds textures and the clearcoat, iridescence, and transmission extensions used by the fish.

## Fish development tools

```bash
npm run fish:generate
npm run fish:validate
npm run fish:inspect
npm run fish:batch
npm run fish:review
```

These tools import the same browser-safe generation core as the registered kit. Generated evidence is written under the ignored `validation/` directory.

## Coral Generator

The Coral Generator preserves one five-color pixel-art language while giving all seven species separate procedural identities:

- Staghorn grows tapered antler colonies with many terminal fingers.
- Elkhorn forms broad, flattened paddle crowns.
- Brain produces a low dome with continuous labyrinth valleys.
- Pillar grows uneven rounded columns with channels and polyp marks.
- Lettuce stacks angled, ruffled plates around a central rosette.
- Sea Fan builds an asymmetric open lattice on a narrow holdfast.
- Sea Rod grows fewer, softer candelabrum branches with rounded polyp tips.

`size`, `density`, `asymmetry`, and `highlight` retain the same public meanings but now affect each species through its own growth rules. The Kit remains deterministic and exports transparent 96×96 RGBA images as PNG or JSON.

## Reviewed 3D coral exports

The offline `tools/coral-3d` pipeline owns ten deterministic, numbered coral models used by Little Reef. It keeps the reviewed GLBs and their checksums under `artifacts/coral-3d`; it is an asset-production tool and is not registered as a browser runtime Kit.

```bash
npm run coral:3d:generate -- /tmp/coral-exports
npm run coral:3d:validate
```

The first command regenerates the ten GLBs and export records. The second reloads the approved exports, validates finite mesh positions, exact checksums and triangle counts, and proves floor contact.

## Triceratops mesh editor

`tools/triceratops-mesh-editor` is a reusable offline procedural editor built around a typed JSON AST and a flat service surface. It owns the reviewed Triceratops program, accepted RFC 6902 transactions, incremental evaluation, topology gates, browser preview, guided review runner, and deterministic GLB export. It is not registered as a public browser Kit.

```bash
npm run triceratops:install
npm run triceratops:test
npm run triceratops:validate
npm run triceratops:serve
```

The committed GLB is a `reviewed-candidate`: it passes structural validation but still requires user art approval and has no rig or animation clips. Compact comparison, orbit, validation, and replay evidence is committed; the 101 MB full review archive is intentionally kept outside Git history.

## Amethyst profile factory

[The standalone amethyst factory](tools/amethyst-profile-factory/README.md) resolves rock identity, categorical specimen profiles, then bounded numeric parameters. Five recipes produce raw clusters, geode fragments, sawn geodes, loose crystals, and tumbled pieces. It includes an interactive Three.js preview, deterministic rerolls, GLB export, tests, and a thirty-view review gallery. It is not registered as a public Studio Kit.

```bash
npm run amethyst:install
npm run amethyst:test
npm run amethyst:serve
```

The output is synthetic and still requires artistic approval; structural validation does not establish photorealism or exhaustive intersection freedom.

## Aquatic Flora Generator

Aquatic Flora `0.2.0` gives Seagrass, Kelp, Branching, and Tuft separate rooted growth grammars while preserving the existing style, palette, size, density, and sway controls. Artifacts now record design profiles and feature counts, and validation proves connected silhouettes, palette depth, style identity, and parameter response.

## Registry and Studio

`registry.json` is generated from `src/catalog.js`:

```bash
npm run registry:build
```

Do not edit `registry.json` manually. Studio resolves each manifest's `source.module`, derives controls and phases from manifest metadata, previews image or mesh artifacts, and downloads Kit-owned exports.

## Documentation

- [Architecture](docs/architecture.md)
- [Kit contract](docs/kit-contract.md)
- [Generator catalog](docs/generator-catalog.md)
- [Development](docs/development.md)
- [Validation](docs/validation.md)
- [Known issues](docs/known-issues.md)
- [Studio handoff](docs/studio-handoff.md)
- [Changelog](CHANGELOG.md)
- [Agent instructions](AGENTS.md)

## Current limits

- The 3D fish is a static asset; animation, skeletons, genetics, breeding, and aquarium simulation are outside this kit.
- Portable mesh previews have been exercised locally in WebGL. Worker execution and production performance budgets require separate evidence.
- Ballista timeline tracks are still not serialized into glTF animations.
- Keep the Kits commit with each recipe. Portable sources pin the Engine commit, implementation and child digests.

## License

[MIT](LICENSE)

## Magic VFX

The [Magic VFX Kit](docs/magic-vfx.md) is one deterministic VFX generator with ten elemental profiles, 16 formations, transparent animation strips, and 1024×1024 atlas export. The offline builder creates ten candidate effect packs; generated artwork still requires game-context and human art review.

## Universal Factory API

[Agent quick start, SDK, MCP, CLI and HTTP](docs/universal.md) · [Discovery inventory](inventory/NexusFactory-Master.json)

## Field Studies

[Ten environment kits](environments/README.md) share seeded layouts between the JavaScript registry and local Blender generators. Use the SDK or agent transports to discover `factory-environment-` entries. Studio presents their reference gallery, layout inspector and local render controls.
