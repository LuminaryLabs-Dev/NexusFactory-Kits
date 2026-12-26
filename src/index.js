export { createRegistry } from "./registry/registry.js";
export { defineDomain, defineKit } from "./domain.js";
export { createArtifact, createImageArtifact, validateArtifactShape, normalizeParameters } from "./contracts.js";
export { createSeededRandom, createRandomStream, deriveSeed } from "./foundation/random.js";
export { exportArtifactGlb } from "./foundation/glb.js";

export { factoryDomain } from "./domains/factory/index.js";
export { objectDomain } from "./domains/factory/object/index.js";
export { weaponDomain } from "./domains/factory/object/weapon/index.js";
export { foliageDomain } from "./domains/factory/object/foliage/index.js";
export { propDomain } from "./domains/factory/object/prop/index.js";
export { structureDomain } from "./domains/factory/object/structure/index.js";
export { vehicleDomain } from "./domains/factory/object/vehicle/index.js";
export { creatureDomain } from "./domains/factory/object/creature/index.js";
export { aquaticCreatureDomain } from "./domains/factory/object/creature/aquatic/index.js";
export { fishObjectDomain } from "./domains/factory/object/creature/aquatic/fish/index.js";
export { materialDomain } from "./domains/factory/material/index.js";
export { pbrMaterialDomain } from "./domains/factory/material/pbr/index.js";
export { stylizedMaterialDomain } from "./domains/factory/material/stylized/index.js";
export { proceduralMaterialDomain } from "./domains/factory/material/procedural/index.js";
export { textureDomain } from "./domains/factory/texture/index.js";
export { textureSubjectDomain } from "./domains/factory/texture/subject/index.js";
export { coralDomain } from "./domains/factory/texture/subject/coral/index.js";
export { fishDomain } from "./domains/factory/texture/subject/fish/index.js";
export { aquaticFloraDomain } from "./domains/factory/texture/subject/aquatic-flora/index.js";
export { textureEnvironmentDomain } from "./domains/factory/texture/environment/index.js";
export { waterDomain } from "./domains/factory/texture/environment/water/index.js";
export { substrateDomain } from "./domains/factory/texture/environment/substrate/index.js";
export { rockDomain } from "./domains/factory/texture/environment/rock/index.js";
export { vfxDomain } from "./domains/factory/vfx/index.js";
export { aquaticVfxDomain } from "./domains/factory/vfx/aquatic/index.js";
export { bubblesDomain } from "./domains/factory/vfx/aquatic/bubbles/index.js";
export { particlesDomain } from "./domains/factory/vfx/aquatic/particles/index.js";
export { lightShaftsDomain } from "./domains/factory/vfx/aquatic/light-shafts/index.js";
export { sceneDomain } from "./domains/factory/scene/index.js";
export { sceneLayerDomain } from "./domains/factory/scene/layer/index.js";
export { layerStackDomain } from "./domains/factory/scene/layer/stack/index.js";
export { layerPlacementDomain } from "./domains/factory/scene/layer/placement/index.js";
export { sceneTerrainDomain } from "./domains/factory/scene/terrain/index.js";
export { terrainProfileDomain } from "./domains/factory/scene/terrain/profile/index.js";
export { aquaticSceneDomain } from "./domains/factory/scene/aquatic/index.js";
export { aquaticPopulationDomain } from "./domains/factory/scene/aquatic/population/index.js";
export { reefDomain } from "./domains/factory/scene/aquatic/reef/index.js";
export { aquariumDomain } from "./domains/factory/scene/aquatic/aquarium/index.js";
export { animationDomain } from "./domains/factory/animation/index.js";
export { kit as ballistaKit, manifest as ballistaManifest } from "./domains/factory/object/weapon/kits/ballista-kit/index.js";
export { kit as treeKit, manifest as treeManifest } from "./domains/factory/object/foliage/kits/tree-kit/index.js";
export { kit as creatureFishKit, kit as fishObjectKit, manifest as creatureFishManifest, manifest as fishObjectManifest } from "./domains/factory/object/creature/aquatic/kits/fish-kit/index.js";
export { kit as coralKit, manifest as coralManifest } from "./domains/factory/texture/kits/coral-kit/index.js";
export { kit as fishKit, manifest as fishManifest } from "./domains/factory/texture/kits/fish-kit/index.js";
export { kit as aquaticFloraKit, manifest as aquaticFloraManifest } from "./domains/factory/texture/kits/aquatic-flora-kit/index.js";
export { kit as reefKit, manifest as reefManifest } from "./domains/factory/scene/kits/reef-kit/index.js";
export { kit as aquariumKit, manifest as aquariumManifest } from "./domains/factory/scene/kits/aquarium-kit/index.js";

export { kit as horrorKit } from "./domains/factory/object/creature/kits/horror-kit/index.js";
export { kit as liminalKit } from "./domains/factory/object/structure/kits/liminal-kit/index.js";
export { kit as distressedKit } from "./domains/factory/material/procedural/kits/distressed-kit/index.js";

export { kit as magicEffectKit, manifest as magicEffectManifest } from "./domains/factory/vfx/kits/magic-effect-kit/index.js";

export { produceVariants, variantReceipt, variantContentHash, VARIANT_RECEIPT_SCHEMA } from "./production/variants.js";
export { kit as footstepImpactKit, manifest as footstepImpactManifest } from "./apps/footstep-impact/index.js";

export { escarpmentKit, caveKit, summitKit, switchbackKit, northernWorldKit, oldGrowthKit, northKits } from "./domains/factory/scene/terrain/kits/seeded-north-kit/index.js";
export { createFactory, invoke, commands } from "./api/index.js";

// Additive producer access. Existing generator-specific exports stay valid.
export {catalog as producerCatalog, getDocument, getHistoryFor, executeDocument} from "./unified/index.js";
