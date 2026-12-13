import { scenes } from "./scenes.js";
import { createSculptKit } from "../foundation/sculpt-kit.js";
import { computeMeshNormals } from "../foundation/geometry.js";
import { createSeededRandom, hashSeed } from "../foundation/random.js";
import { build, normalize, hash } from "../composition/forge.js";
import mini from "../composition/mini.js";

export { scenes };
export const environmentId = (id) => "factory-environment-" + id;
const spec = normalize({ outputs: ["tree", "treeLength", "hull", "centroid"] });
const parameters = [
  { id: "spread", type: "number", minimum: 0.55, maximum: 1.15, default: 1 },
  { id: "relief", type: "number", minimum: 0.5, maximum: 1.5, default: 1 },
];

// Use the same two operators as the original reference pipeline.
export function layout(seed, { spread = 1, relief = 1 } = {}) {
  if (
    !Number.isInteger(seed) ||
    seed < 0 ||
    seed > 4294967295 ||
    ![spread, relief].every(
      (n, i) =>
        Number.isFinite(n) &&
        n >= parameters[i].minimum &&
        n <= parameters[i].maximum,
    )
  )
    throw new RangeError(
      "Expected uint32 seed, spread 0.55–1.15 and relief 0.5–1.5",
    );
  const random = createSeededRandom(seed);
  function axis() {
    const x = 0.08 + 0.84 * random();
    return spread === 1 ? x : 0.5 + (x - 0.5) * spread;
  }
  const points = Array.from({ length: 12 }, () => [axis(), axis()]);
  const height = mini.step(
    "value-noise",
    mini.parse("delivery network with trees"),
    seed,
  );
  const result = build(spec, { points });
  if (
    !height.valid ||
    result.status !== "passed" ||
    result.product.tree.length !== 11 ||
    height.product.field.length !== 3619
  )
    throw Error("Environment layout validation failed");
  const digest = hash({
    valid: true,
    results: {
      height,
      layout: {
        ...result,
        valid: true,
        checks: result.attempts[result.best].checks,
      },
    },
  });
  return {
    seed,
    points,
    ...result.product,
    field: height.product.field.map((x) =>
      relief === 1 ? x : 0.5 + (x - 0.5) * relief,
    ),
    pipelineDigest: digest,
    spread,
    relief,
  };
}

// Y-up schematic for Studio and GLB consumers. Detailed geometry lives in Blender.
function blockout(scene, { seed, params }) {
  const numeric =
    /^\d+$/.test(seed) && Number(seed) <= 4294967295
      ? Number(seed)
      : hashSeed(seed);
  const data = layout(numeric, params);
  const positions = [],
    indices = [];
  for (let z = 0; z < 47; z++)
    for (let x = 0; x < 77; x++) {
      const i = z * 77 + x;
      positions.push(x - 38, (data.field[i] - 0.5) * 7, z - 23);
      if (z < 46 && x < 76)
        indices.push(i, i + 77, i + 1, i + 1, i + 77, i + 78);
    }
  function mesh(id, material, positions, indices) {
    return {
      id,
      material,
      positions,
      indices,
      normals: computeMeshNormals({ positions, indices }),
    };
  }
  const meshes = [mesh("field", "ground", positions, indices)];
  const anchors = data.points.map(([u, v], i) => {
    const x = Math.round(76 * u),
      z = Math.round(46 * v),
      y = positions[(z * 77 + x) * 3 + 1];
    const a = x - 38,
      b = z - 23;
    meshes.push(
      mesh(
        "anchor-" + i,
        "marker",
        [
          a - 0.55,
          y - 0.3,
          b - 0.55,
          a + 0.55,
          y - 0.3,
          b - 0.55,
          a,
          y - 0.3,
          b + 0.55,
          a,
          y + 2,
          b,
        ],
        [0, 1, 2, 0, 3, 1, 1, 3, 2, 2, 3, 0],
      ),
    );
    return [a, y + 2, b];
  });
  for (const [i, j] of data.tree) {
    const [x, y, z] = anchors[i],
      [a, b, c] = anchors[j];
    const dx = a - x,
      dz = c - z,
      len = Math.hypot(dx, dz);
    if (!len) continue;
    const u = (0.09 * dz) / len,
      v = (-0.09 * dx) / len;
    meshes.push(
      mesh(
        "link-" + i + "-" + j,
        "marker",
        [x - u, y, z - v, x + u, y, z + v, a + u, b, c + v, a - u, b, c - v],
        [0, 1, 2, 0, 2, 3],
      ),
    );
  }
  return {
    meshes,
    materials: {
      ground: { baseColorFactor: [0.07, 0.24, 0.24, 1] },
      marker: { baseColorFactor: [1, 0.66, 0.16, 1], doubleSided: true },
    },
    metadata: { environment: scene.id, representation: "layout", layout: data },
  };
}

function make(scene) {
  return createSculptKit(
    {
      id: environmentId(scene.id),
      displayName: scene.title,
      domainPath: "n:factory:scene:terrain",
      requires: ["factory:scene:terrain", "factory:artifact", "factory:seed"],
      provides: ["environment:" + scene.id, "environment:layout"],
      parameterSchema: parameters,
      editor: { primary: ["spread", "relief"] },
      source: { module: "src/environments/index.js", exportName: scene.id },
      metadata: {
        environment: scene,
        outputFormats: ["glb", "json"],
        representation: "layout",
        blender: "environments/" + scene.id + ".py",
      },
    },
    (request) => blockout(scene, request),
  );
}
export const environments = scenes.map(make);
export const {
  mills,
  spores,
  dune,
  fjord,
  reef,
  vault,
  frost,
  shrine,
  transit,
  orbit,
} = Object.fromEntries(
  environments.map((kit) => [kit.manifest.metadata.environment.id, kit]),
);
