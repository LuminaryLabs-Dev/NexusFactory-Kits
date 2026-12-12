# Relics of Jotunheim factory ports

Source: [Relics main at eac40db](https://github.com/LuminaryLabs-Publish/Relics-of-Jotunheim/commit/eac40dbe5c6416429f9cadff16731b7b262f96b8).

## Registry kits

| Kit | Purpose |
| --- | --- |
| `factory-scene-terrain-escarpment` | Western wall with seeded clefts, ribs and crown |
| `factory-scene-terrain-walkup-cave` | Walk-up cavity, floor and sealed back as editable mesh |
| `factory-scene-terrain-summit-lods` | Independently exported summit; set LOD 0–9 |
| `factory-scene-terrain-switchbacks` | Graded seeded route ribbon and centerline metadata |
| `factory-scene-terrain-northern-world` | 2 km × 4 km terrain assembly, cave and switchbacks |
| `factory-object-foliage-old-growth` | Seeded towering tree with nested crown and vine assembly |

The terrain family shares one seed, coordinate system (Y-up metres, north is −Z), terrain field and outer edge calculation. Use the same seed and `segments` value for the terrain assembly, escarpment and standalone summit. Pick one summit LOD per preview/export; the implementation retains the same perimeter across all ten. The path mesh describes geometry, not a navigation guarantee for another host. Cave geometry includes an opening and is not a signed SDF input. The exported terrain shows material colors without the game renderer's terrain shaders, gameplay collision, or weather.

Each registry kit uses standard generation, reroll, randomize, validation and GLB/JSON output. These modules are browser-safe and have no Three.js runtime dependency. Studio is a consumer; this port does not edit Studio.

## Reusable source ports

`ports/relics-geometry` contains the Three.js-dependent relics and Prism, character anatomy/skin/hair/motion, Frost Giant, longship, World Serpent, jaw/teeth/spine/cohesion, and sea/wake/drain components. These are reusable source modules without the Relics UI, campaign state, or encounter orchestration. They are not Studio registry entries. Install the repository's pinned dev dependencies to run the Node source-port tests. They do not alter the live Relics game.

`tools/mesh-sdf-factory` contains the portable SDF baker, packing/lookup, iso-surface extraction, and environment/terrain adapters. Small fixture sources and a reference receipt are included; rebake generated buffers locally. This tool owns field conversion, not in-game collisions or fluid behavior.

## Verification
```sh
npm ci
npm run validate
npm run demo
node tools/mesh-sdf-factory/test/kit.test.mjs
```
The registry checks exercise seed replay, all ten summit seams, and real GLB export. Source-port checks instantiate the relic, character, giant, ship and serpent meshes with no game or DOM. A Studio visual review remains separate from these checks.
