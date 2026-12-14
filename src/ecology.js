import {
  createState,
  runPhase,
  exportArtifact,
} from "./domains/factory/object/foliage/kits/tree-kit/index.js";
import { createSeededRandom, hashSeed } from "./foundation/random.js";
export const profiles = [
  {
    name: "Lantern",
    shyness: 1,
    spread: 0.67,
    dominance: 0.65,
    light: 0.81,
    life: 116,
  },
  {
    name: "Sail",
    shyness: 0.88,
    spread: 0.48,
    dominance: 0.81,
    light: 0.56,
    life: 140,
  },
  {
    name: "Fan",
    shyness: 0.72,
    spread: 0.88,
    dominance: 0.4,
    light: 0.93,
    life: 96,
  },
];
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const distance = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
const site = (id, x, z, species) => ({
  id,
  x,
  z,
  species,
  age: 0,
  energy: 1,
  branches: [],
});
export function grove(seed = "42", count = 2) {
  const rand = createSeededRandom(seed);
  const trees = Array.from({ length: count }, (_, i) =>
    i < 2
      ? site(i, i * 5 - 2.5, 0, 0)
      : site(
          i,
          (((i - 2) % 5) - 2) * 5 + rand(),
          (Math.floor((i - 2) / 5) + 1) * 5 + rand(),
          i % 3,
        ),
  );
  return {
    seed: String(seed),
    time: 0,
    water: 0.78,
    wind: 0.06,
    light: 0.91,
    shyness: 1,
    soil: 1,
    litter: 0,
    next: count,
    trees,
  };
}
// Directional room before an advancing shoot crosses the shared canopy boundary.
export function room(origin, near, dx, dz, margin) {
  let reach = Infinity;
  for (const other of near) {
    const x = other.x - origin.x,
      z = other.z - origin.z,
      d = Math.hypot(x, z),
      dot = (x * dx + z * dz) / d;
    if (dot > 0)
      reach = Math.min(reach, Math.max(0.04, d * 0.5 - margin) / dot);
  }
  return reach;
}
function grow(tree, all, state) {
  const { x, z, species, id } = tree,
    p = profiles[species],
    near = all.filter((b) => b.id !== id && distance(tree, b) < 12);
  const exposure = (dx, dz) =>
    state.light /
    (1 +
      near.reduce(
        (s, b) =>
          s +
          (Math.max(0, (b.x - x) * dx + (b.z - z) * dz) * clamp(b.age / 15)) /
            distance(tree, b) ** 2,
        0,
      ));
  const water = (state.water * state.soil) / (1 + near.length * 0.055);
  const age = tree.age + 1,
    energy = clamp(0.56 * tree.energy + 0.44 * (water + 0.38 * state.light)),
    maturity = clamp(age / 22) * (0.65 + 0.35 * energy);
  const request = {
    seed: state.seed + ":" + id,
    params: {
      maturity,
      leaderDominance: p.dominance,
      branchSpread: p.spread,
      upwardGrowth: 0.76,
      branchDensity: 0.68,
    },
  };
  const base = runPhase(createState(request), "growth").outputs.growth;
  const branches = [];
  for (const axis of base.axes) {
    const old = tree.branches.find((b) => b.id === axis.id),
      parent = branches.find((b) => b.id === axis.parentId);
    const [u, , v] = axis.points.at(-1),
      first = axis.points[0],
      start = parent
        ? parent.points.reduce((a, b) =>
            Math.abs(b[1] - first[1]) < Math.abs(a[1] - first[1]) ? b : a,
          )
        : [0, 0, 0];
    const trunk = !parent,
      angle = Math.atan2(v - first[2], u - first[0]);
    let best;
    for (const delta of [0, 0.35, -0.35, 0.76, -0.76]) {
      const theta = angle + delta,
        dx = Math.cos(theta),
        dz = Math.sin(theta),
        light = exposure(dx, dz);
      const space = room({ x: x + start[0], z: z + start[2] }, near, dx, dz, 1);
      const score =
        light * p.light +
        clamp(space / 3) * p.shyness * state.shyness -
        0.28 * Math.abs(delta) +
        dx * state.wind * 0.25;
      if (!best || score > best.score) best = { dx, dz, score, light };
    }
    const { dx, dz, light } = best;
    const damage = clamp((old?.damage ?? 0) + (energy < 0.26 ? 0.1 : -0.04));
    const available = energy * light * (1 - damage),
      active = available > 0.08;
    const desired = trunk
      ? 0
      : Math.hypot(u - first[0], v - first[2]) *
        (0.72 + 0.44 * light) *
        clamp(age / 9);
    const length = active
      ? Math.min(desired, (old?.length ?? 0) + 0.44 * available)
      : Math.max(0.03, (old?.length ?? 0) * 0.95);
    const clearance = state.shyness * p.shyness;
    const points = axis.points.map(([a, b, c], i) => {
      const t = i / (axis.points.length - 1);
      let X =
          start[0] +
          (trunk ? a * 0.38 : dx * length * t) +
          state.wind * 0.36 * t * t,
        Z = start[2] + (trunk ? c * 0.38 : dz * length * t);
      const r = Math.hypot(X, Z) || 0.00001;
      const reach = room(tree, near, X / r, Z / r, 1.1);
      const factor = 1 - clearance * (1 - clamp(reach / r));
      return [
        X * factor,
        start[1] + (b - first[1]) * (0.28 + 0.72 * clamp(age / 14)),
        Z * factor,
      ];
    });
    branches.push({
      ...axis,
      points,
      age,
      length,
      damage,
      active,
      light,
      direction: [dx, dz],
      radiusStart: axis.radiusStart * (0.53 + 0.47 * maturity),
      radiusEnd: axis.radiusEnd * (0.53 + 0.47 * maturity),
    });
  }
  // Constrain developing terminal regions before fitting or tessellation.
  const terminals = base.terminalRegions.map((region) => {
    const axis = branches.find((b) => b.id === region.axisId);
    // Only constrain the face directed toward each neighbor. A shoot on
    // the opposite side of the trunk retains its available canopy volume.
    const radius = clamp(
      Math.min(
        ...near.map((other) => {
          const d = distance(tree, other);
          const projected = Math.max(
            ...axis.points.map(
              ([x, , z]) =>
                ((other.x - tree.x) * x + (other.z - tree.z) * z) / d,
            ),
          );
          return (d * 0.5 - 0.24 - projected) / (1.95 * region.weight);
        }),
      ),
      0.18,
      1,
    );
    return {
      ...region,
      weight:
        region.weight *
        (0.19 + 0.81 * clamp(age / 17)) *
        clamp(energy + 0.22, 0.2, 1) *
        (1 - state.shyness * p.shyness * (1 - radius)),
    };
  });
  return { ...tree, age, energy, request, branches, terminals };
}
export function treeArtifact(t) {
  let s = runPhase(createState(t.request), "growth");
  const growth = s.outputs.growth;
  growth.axes = t.branches.filter((a) => a.kind !== "branch" || a.damage < 1);
  growth.branchCount = growth.axes.filter((a) => a.kind === "branch").length;
  growth.terminalRegions = t.terminals;
  for (const phase of ["bezier", "wood", "foliage", "artifact", "validate"])
    s = runPhase(s, phase);
  return s.artifact;
}
export function treeGLB(t) {
  return exportArtifact(treeArtifact(t), "glb").bytes;
}
export function tick(source, event = {}) {
  const s = structuredClone(source);
  for (const key of ["water", "wind", "light", "shyness"]) {
    if (!(key in event)) continue;
    const value = event[key];
    if (
      !Number.isFinite(value) ||
      value < (key === "wind" ? -1 : 0) ||
      value > 1
    )
      throw RangeError(key);
    s[key] = value;
  }
  if (event.remove !== undefined)
    s.trees = s.trees.filter((t) => t.id !== event.remove);
  function plant(x, z, species) {
    if (s.trees.length >= 64 || s.trees.some((t) => distance(t, { x, z }) < 4))
      return;
    if (
      ![x, z].every(Number.isFinite) ||
      !Number.isInteger(species) ||
      !profiles[species]
    )
      throw RangeError("site");
    s.trees.push(site(s.next++, x, z, species));
  }
  if (event.plant) plant(...event.plant);
  const count = event.steps ?? 1;
  if (!Number.isInteger(count) || count < 1 || count > 100)
    throw RangeError("steps");
  for (let i = 0; i < count; i++) {
    s.time++;
    const before = s.trees.sort((a, b) => a.id - b.id),
      next = before.map((t) => grow(t, before, s));
    s.trees = next.filter(
      (t) => t.age < profiles[t.species].life && t.energy > 0.03,
    );
    s.litter = s.litter * 0.91 + next.length - s.trees.length;
    s.soil = clamp(s.soil * 0.99 + 0.007 + 0.025 * s.litter, 0.2, 1);
    if (s.time % 12 === 0)
      for (const t of s.trees.slice()) {
        if (t.energy > 0.48 && t.age >= 30) {
          const a = hashSeed(s.seed + ":" + t.id + ":" + s.time) * 0.0001;
          plant(t.x + 6 * Math.cos(a), t.z + 6 * Math.sin(a), t.species);
        }
      }
    const planted = s.trees;
    s.trees = planted.map((t) => (t.age ? t : grow(t, planted, s)));
  }
  return s;
}
export const develop = {
  id: "develop",
  version: "1",
  inputs: { state: "object", event: "object" },
  outputs: { state: "object" },
  execute: ({ state, event }) => ({ state: tick(state, event) }),
};
export const forestProducer = {
  id: "forest",
  version: "1",
  kind: "producer",
  inputs: develop.inputs,
  outputs: develop.outputs,
  steps: [
    {
      id: "growth",
      use: "develop",
      version: "1",
      bind: { state: "input.state", event: "input.event" },
    },
  ],
  publish: { state: "growth.state" },
};
