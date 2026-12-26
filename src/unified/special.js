// Offline and Three.js providers are only loaded when selected. Serialize
// actual geometry in world coordinates without random UUIDs or scene objects.
function meshData(root) {
  root.updateMatrixWorld(true);
  const meshes = [];
  root.traverse((node) => {
    if (!node.isMesh || !node.geometry?.attributes?.position) return;
    const g = node.geometry,
      positions = Array.from(g.attributes.position.array);
    if (!positions.length || !positions.every(Number.isFinite))
      throw Error("Invalid positions");
    meshes.push({
      name: node.name,
      matrix: Array.from(node.matrixWorld.elements, (n) =>
        Number(n.toFixed(9)),
      ),
      positions,
      indices: g.index ? Array.from(g.index.array) : null,
      colors: [node.material].flat().map((m) => m?.color?.getHex?.() ?? null),
    });
  });
  if (!meshes.length) throw Error("Empty model");
  return { meshes };
}
export async function generateSpecial(kind, p, seed) {
  if (kind === "sdf") {
    const { bakeMeshSDF } =
      await import("../../tools/mesh-sdf-factory/src/mesh-sdf.mjs");
    if (
      !Number.isInteger(p.resolution) ||
      p.resolution < 8 ||
      p.resolution > 64
    )
      throw Error("Invalid SDF resolution");
    const { values, dims, step, origin } = bakeMeshSDF(p.mesh, {
      resolution: p.resolution,
      sign: "signed",
    });
    return { values, dims, step, origin };
  }
  if (kind === "amethyst") {
    const { generate } =
      await import("../../tools/amethyst-profile-factory/src/factory.mjs");
    const a = generate({ profile: p.profile, seed });
    return {
      ...meshData(a.group),
      signature: a.signature,
      specimen: a.specimen,
    };
  }
  if (kind === "coral") {
    const { buildCoralCandidate } =
      await import("../../tools/coral-3d/coral-generator.mjs");
    const { CORAL_PRESETS } =
      await import("../../tools/coral-3d/coral-presets.mjs");
    if (!Number.isInteger(p.preset) || !CORAL_PRESETS[p.preset])
      throw Error("Bad preset");
    const { root, encoding } = buildCoralCandidate({
      ...CORAL_PRESETS[p.preset],
      seed,
    });
    return { ...meshData(root), encoding };
  }
  if (kind === "dinosaur") {
    const { generate, validate } =
      await import("../../tools/triceratops-mesh-editor/services/factory-service.mjs");
    const data = await generate({ seed, forceClean: true });
    const report = await validate(data);
    if (report.valid === false || report.verdict === "fail")
      throw Error("Invalid mesh");
    return meshData(data.outputs.asset.root);
  }
  const port = await import("../../ports/relics-geometry/index.mjs");
  switch (kind) {
    case "relic":
      return meshData(port.makeRelicKit(p.style, seed));
    case "longship":
      return meshData(port.makeLongshipKit(seed).root);
    case "giant":
      return meshData(port.frostGiantKit(seed).build().root);
    case "waves":
      return meshData(port.makeWaveKit().mesh);
    case "serpent": {
      const s = port.makeCohesiveSerpent({ seed });
      s.pose(p.pose);
      s.finishFrame();
      return meshData(s.root);
    }
    case "character": {
      const c = port.createFoundryCharacter(
        port.resolveCharacterRecipe({ seed, age: p.age }),
      );
      try {
        return meshData(c.scene);
      } finally {
        c.dispose();
      }
    }
    default:
      throw Error("Missing provider " + kind);
  }
}
