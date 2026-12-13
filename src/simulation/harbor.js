import { createSeededRandom } from "../foundation/random.js";
import {
  createBoxMesh,
  createCylinderMesh,
  createConeMesh,
  createMesh,
  addTriangle,
} from "../foundation/geometry.js";
import { createArtifact, validateArtifactShape } from "../contracts.js";
import { fit } from "../foundation/spatial.js";
import { build } from "../composition/forge.js";

// One to-scale illustrative settlement, Y up. Each occupied bay fronts the same quay.
export function harbor({
  seed = 4201,
  years = 100,
  offsets = {},
  repair = false,
} = {}) {
  if (!Number.isInteger(years) || years < 1 || years > 500)
    throw Error("Years must be 1–500");
  const random = createSeededRandom(seed),
    history = [];
  let population = 60,
    stock = 45,
    cash = 100;
  for (let year = 1; year <= years; year++) {
    const crop = Math.floor((60 + year * 0.65) * (0.65 + random() * 0.7));
    const need = population,
      available = stock + crop;
    const imports = Math.min(
      Math.max(0, need - available),
      Math.floor(cash / 2),
      40,
    );
    const exports = Math.max(0, available - need - 50);
    const shortage = Math.max(0, need - available - imports);
    cash += exports + 5 - 2 * imports;
    stock = Math.max(0, available + imports - exports - need);
    population = Math.max(
      10,
      population +
        (shortage ? -Math.ceil(shortage * 0.2) : Number(random() < 0.75)),
    );
    history.push({ year, population, stock, imports, exports, cash, shortage });
  }
  const count = Math.max(2, Math.ceil(population / 10)),
    span = count * 4 + 6;
  const meshes = [],
    checks = [],
    parts = [],
    points = [];
  const box = (id, x, y, z, w, h, d, mat) =>
    meshes.push(createBoxMesh(id, [x, y, z], [w, h, d], mat));
  box("land", 0, -0.5, 2, span, 1, 10, "grass");
  box("sea", 0, -0.6, -9, span, 0.4, 12, "sea");
  box("quay", 0, 0.03, 0, span, 0.06, 2, "stone");
  box("pier", 0, 0.03, -5, 2, 0.06, 8, "wood");
  for (let i = 0; i < count; i++) {
    const id = "house-" + i,
      x = (i - (count - 1) / 2) * 4,
      h = 2 + random() * 1.4,
      w = 2.4 + random() * 0.9;
    const delta = offsets[id] ?? 0;
    if (!Number.isFinite(delta) || Math.abs(delta) > 10)
      throw Error("Invalid roof offset");
    const rim = (y) =>
      [
        [-1, -1],
        [1, -1],
        [1, 1],
        [-1, 1],
      ].map(([a, b]) => [x + (a * w) / 2, y, 3 + b * 1.5]);
    const joint = fit({ rim: rim(h + delta), target: rim(h), repair });
    const y = joint.points[0][1];
    box(id + "/wall", x, h / 2, 3, w, h, 3, "lime");
    const roof = createMesh(id + "/roof", i % 3 ? "tile" : "slate");
    const a = [x - w / 2, y, 1.5],
      b = [x + w / 2, y, 1.5],
      c = [x + w / 2, y, 4.5],
      d = [x - w / 2, y, 4.5];
    const e = [x, y + 1.4, 1.5],
      f = [x, y + 1.4, 4.5];
    for (const face of [
      [a, e, b],
      [d, c, f],
      [a, d, f],
      [a, f, e],
      [b, e, f],
      [b, f, c],
      [a, b, c],
      [a, c, d],
    ])
      addTriangle(roof, ...face);
    meshes.push(roof);
    for (const side of [-1, 1]) {
      box(
        id + "/post" + side,
        x + side * (w / 2 - 0.07),
        h / 2,
        1.46,
        0.14,
        h,
        0.12,
        "wood",
      );
      box(
        id + "/window" + side,
        x + side * 0.85,
        1.3,
        1.46,
        0.48,
        0.69,
        0.1,
        "glass",
      );
    }
    box(id + "/beam", x, h - 0.09, 1.45, w, 0.16, 0.14, "wood");
    box(
      id + "/chimney",
      x + w * 0.27,
      y + 0.96,
      3.7,
      0.36,
      1.24,
      0.36,
      "stone",
    );
    const z = 5.6 + random() * 0.6;
    meshes.push(
      createCylinderMesh(
        id + "/trunk",
        [x, 0, z],
        [x, 1.4, z],
        0.14,
        6,
        "wood",
      ),
      createConeMesh(
        id + "/crown",
        [x, 0.7, z],
        [x, 3.5 + random() * 2, z],
        0.98,
        8,
        "pine",
      ),
    );
    box(id + "/door", x, 0.8, 1.47, 0.78, 1.6, 0.06, "wood");
    box(id + "/path", x, 0.03, 1.25, 0.9, 0.06, 0.5, "stone");
    points.push([x, 0]);
    checks.push({ id: id + "/joint", pass: joint.pass, value: joint.maximum });
    parts.push({ id, x, h, w, roof: y, repaired: y !== h + delta });
  }
  if (Object.keys(offsets).some((k) => !parts.some((p) => p.id === k)))
    throw Error("Unknown house");
  const road = build({ outputs: ["tree", "treeLength"] }, { points });
  checks.push({
    id: "connected",
    pass: road.status === "passed" && road.product.tree.length === count - 1,
  });
  const beacon = span / 2 - 1.5;
  meshes.push(
    createCylinderMesh(
      "tower",
      [beacon, 0, 3],
      [beacon, 6, 3],
      1.1,
      12,
      "stone",
    ),
    createCylinderMesh(
      "lantern",
      [beacon, 6, 3],
      [beacon, 7, 3],
      0.85,
      12,
      "glass",
    ),
    createConeMesh("spire", [beacon, 7, 3], [beacon, 9, 3], 1.2, 12, "tile"),
  );
  for (const side of [-1, 1]) {
    const x = side * 2.4;
    box("boat" + side, x, -0.18, -6, 1.65, 0.65, 4, "wood");
    box("mast" + side, x, 1.9, -6, 0.12, 4, 0.12, "wood");
    const sail = createMesh("sail" + side, "lime");
    const a = [x, 0.6, -6],
      b = [x, 3.8, -6],
      c = [x, 0.6, -7.85];
    addTriangle(sail, a, b, c);
    addTriangle(sail, a, c, b);
    meshes.push(sail);
    for (let i = 0; i < 5; i++)
      box(
        "pile" + side + "-" + i,
        side * 0.93,
        -0.12,
        -3.4 - i * 1.35,
        0.19,
        1.2,
        0.19,
        "wood",
      );
  }
  const materials = Object.fromEntries(
    Object.entries({
      pine: [0.025, 0.2, 0.12],
      glass: [0.96, 0.58, 0.08],
      slate: [0.075, 0.15, 0.21],
      tile: [0.68, 0.2, 0.1],
      lime: [0.98, 0.83, 0.57],
      grass: [0.31, 0.5, 0.31],
      sea: [0.06, 0.39, 0.58],
      stone: [0.57, 0.53, 0.47],
      wood: [0.28, 0.13, 0.05],
    }).map(([k, c]) => [k, { baseColor: [...c, 1] }]),
  );
  const artifact = createArtifact({
    kitId: "coastal-settlement",
    domainPath: "factory.scene",
    seed,
    params: { years },
    meshes,
    materials,
    metadata: {
      parts,
      renderHints: {
        showGrid: false,
        showGround: false,
        background: 0x102536,
        camera: { azimuth: 2.73, elevation: 0.52, framing: 0.77 },
      },
    },
  });
  checks.push({ id: "mesh", pass: validateArtifactShape(artifact).valid });
  return {
    history,
    parts,
    road: road.product,
    checks,
    artifact,
    valid: checks.every((c) => c.pass),
  };
}
