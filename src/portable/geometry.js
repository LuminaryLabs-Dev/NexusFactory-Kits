import {
  createMesh,
  computeMeshNormals,
  createBeamMesh,
  meshBounds,
} from "../foundation/geometry.js";
import { createSeededRandom } from "../foundation/random.js";

const colors = [
  [
    [0.48, 0.23, 0.105],
    [0.115, 0.061, 0.036],
    [0.86, 0.67, 0.38],
    [0.09, 0.29, 0.28],
  ],
  [
    [0.12, 0.31, 0.38],
    [0.032, 0.054, 0.085],
    [0.82, 0.52, 0.21],
    [0.7, 0.82, 0.81],
  ],
  [
    [0.75, 0.69, 0.56],
    [0.18, 0.21, 0.23],
    [0.39, 0.5, 0.26],
    [0.52, 0.18, 0.09],
  ],
  [
    [0.37, 0.1, 0.066],
    [0.05, 0.043, 0.05],
    [0.89, 0.69, 0.31],
    [0.62, 0.37, 0.17],
  ],
  [
    [0.23, 0.255, 0.28],
    [0.042, 0.055, 0.075],
    [0.58, 0.69, 0.72],
    [0.88, 0.29, 0.04],
  ],
];
const tau = 2 * Math.PI;
const power = (v, e) => Math.sign(v) * Math.abs(v) ** e;
// Ring sweeps have explicit winding, closed undersides and independently modelled inner walls.
function surface(id, part, profile) {
  const [kind, w, h, d, x, y, z, m, taper] = part;
  const mat = "finish-" + m;
  if (kind === "rail") {
    const mesh = createBeamMesh(
      id,
      [w, h, d],
      [x, y, z],
      taper * (0.8 + profile * 0.1),
      taper * (0.8 + profile * 0.1),
      mat,
    );
    return mesh;
  }
  const mesh = createMesh(id, mat);
  const pointsIndex = new Map();
  function index(point) {
    if (!pointsIndex.has(point)) {
      pointsIndex.set(point, mesh.positions.length / 3);
      mesh.positions.push(...point);
    }
    return pointsIndex.get(point);
  }
  const round = kind !== "box";
  const segments = round ? 20 : 16;
  const flipped = ["disc", "loop", "tube"].includes(kind);
  const wall = kind === "hollow" || kind === "tube";
  const torus = kind === "loop" || kind === "ring";
  const e = round ? 1 : [0.08, 0.19, 0.4][profile - 1];
  const lip = [0.035, 0.075, 0.12][profile - 1];
  const rings = [];
  function ring(level, radius) {
    const points = [];
    for (let i = 0; i < segments; i++) {
      const a = (tau * (i + 0.5)) / segments;
      const u = radius * power(Math.cos(a), e),
        q = radius * power(Math.sin(a), e);
      points.push(
        radius === 0 && i
          ? points[0]
          : flipped
            ? [x + (u * w) / 2, y + ((1 - q) * h) / 2, z + (level - 0.5) * d]
            : [x + (u * w) / 2, y + level * h, z + (q * d) / 2],
      );
    }
    rings.push(points);
  }
  if (torus) {
    const thickness = 0.12 + 0.045 * profile;
    for (let i = 0; i <= 10; i++) {
      const a = (tau * i) / 10 - Math.PI / 2;
      ring(0.5 + 0.5 * Math.sin(a), 1 - thickness + thickness * Math.cos(a));
    }
  } else if (kind === "soft") {
    for (let i = 0; i <= 10; i++) {
      const a = Math.PI * (i / 10 - 0.5);
      ring(
        0.5 + 0.5 * power(Math.sin(a), 0.85),
        i === 0 || i === 10 ? 0 : Math.cos(a) ** (0.95 - 0.11 * profile),
      );
    }
  } else {
    const flare = kind === "box" ? 1 : 1 + (profile - 2) * 0.055;
    const top = taper * flare;
    const foot = kind === "tube" ? 0.76 : 0;
    ring(0, foot);
    ring(0, 1 - lip);
    ring(lip, 1);
    if (profile === 3) ring(0.5, (1 + top) * 0.512);
    ring(1 - lip, top);
    ring(1, top * (1 - lip));
    if (wall) {
      ring(1, top * 0.77);
      ring(0.9, top * 0.73);
      ring(kind === "tube" ? 0 : 0.12, kind === "tube" ? foot : 0.75);
      if (kind !== "tube") ring(0.12, 0);
    } else ring(1, 0);
  }
  function tri(a, b, c) {
    if (
      a.some((v, i) => Math.abs(v - b[i]) > 1e-9) &&
      a.some((v, i) => Math.abs(v - c[i]) > 1e-9) &&
      b.some((v, i) => Math.abs(v - c[i]) > 1e-9)
    )
      mesh.indices.push(index(a), index(b), index(c));
  }
  for (let j = 1; j < rings.length; j++)
    for (let i = 0; i < segments; i++) {
      const a = rings[j - 1],
        b = rings[j],
        k = (i + 1) % segments;
      tri(a[i], b[i], b[k]);
      tri(a[i], b[k], a[k]);
    }
  return mesh;
}
export function realize({ design, seed, params, parts }) {
  const random = createSeededRandom(seed);
  const palette = colors[params.finish - 1];
  const materials = Object.fromEntries(
    palette.map((c, i) => [
      "finish-" + i,
      {
        baseColor: [...c.map((x) => x * (0.94 + 0.06 * random())), 1],
        roughness: i === 2 ? 0.36 : 0.65,
        metallic: i === 2 ? 0.52 : 0.04,
      },
    ]),
  );
  const meshes = parts.map((p, i) =>
    surface(p[0] + "-" + i, p, params.profile),
  );
  const bounds = meshBounds(meshes);
  const dims = [params.width, params.height, params.depth].map((n) => n / 100);
  if (!bounds.size.every((x) => x > 1e-6))
    throw Error("Invalid source envelope");
  for (const mesh of meshes) {
    mesh.positions = mesh.positions.map((v, i) => {
      const a = i % 3;
      return (
        ((v - bounds.min[a]) / bounds.size[a] - (a === 1 ? 0 : 0.5)) * dims[a]
      );
    });
    mesh.normals = computeMeshNormals(mesh);
  }
  return {
    meshes,
    materials,
    metadata: {
      units: "m",
      pivot: "support-centre",
      axis: "Y",
      family: design.family,
      components: design.forms,
    },
  };
}
