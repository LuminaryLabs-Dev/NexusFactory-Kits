import { createSeededRandom } from "./foundation/random.js";
import { room } from "./ecology.js";
const biomes =
  "Amber Glacial Orchid Abyssal Cinder Jade Frost Spore Pearl Rust Twilight Quartz Tidal Moss Dusk Solar".split(
    " ",
  );
const forms =
  "Mangrove Fanthorn Spireleaf Bloom Parasol Reed Lantern Vine Reef Antler Sponge Crown Anemone Crystal Fountain Polyp Strider Grazer Manta Hopper Skimmer Walker Beetle Drifter Arch Pagoda Beacon Array Dome Gate Turbine Hive".split(
    " ",
  );
const hue = [
  36, 191, 303, 220, 12, 144, 205, 72, 181, 21, 252, 281, 167, 98, 324, 49,
];
const tau = Math.PI * 2;
const range = (n, f) => Array.from({ length: n }, (_, i) => f(i));
const clamp = (x) => Math.max(0, Math.min(1, x));
export const designs = range(512, (id) => {
  const biome = id >> 5,
    form = id % 32,
    r = createSeededRandom("design:" + id);
  return {
    id,
    name: biomes[biome] + " " + forms[form],
    biome,
    form,
    role: ["producer", "colony", "consumer", "structure"][form >> 3],
    arms: 3 + Math.floor(r() * 7),
    reach: 0.45 + r(),
    height: 0.7 + 1.7 * r(),
    whorls: 1 + Math.floor(r() * 4),
    speed: 0.2 + r(),
    hue: (hue[biome] + form * 19) % 360,
  };
});
// Compact primitives shared between instanced views, inspection and inventory tests.
export function assemble(id, age = 1) {
  const d = designs[id],
    f = d.form,
    p = [],
    h = d.height * age,
    r = d.reach * age,
    n = d.arms;
  function part(type, x, y, z, a, b, c, yaw = 0, lean = 0, tint = 0) {
    p.push({ type, x, y, z, a, b, c, yaw, lean, tint });
  }
  function circle(count, radius, fn) {
    for (let i = 0; i < count; i++) {
      const a = (i * tau) / count;
      fn(Math.sin(a) * radius, Math.cos(a) * radius, a, i);
    }
  }
  if (f < 16) {
    const colony = f >= 8;
    part("stem", 0, h / 2, 0, 0.12 * r, h, 0.12 * r);
    const shape = [
      "cone",
      "leaf",
      "stem",
      "leaf",
      "cap",
      "cone",
      "gem",
      "stem",
      "stem",
      "cone",
      "cap",
      "gem",
      "leaf",
      "gem",
      "cone",
      "cap",
    ][f];
    for (let j = 0; j < d.whorls; j++) {
      const s = 1 - j / (d.whorls + 1);
      circle(n, r * s * 0.56, (x, z, a, i) => {
        const reach =
          h * (0.22 + 0.085 * (f % 5)) * (1 + 0.21 * Math.sin(i * 7));
        part(
          shape,
          x,
          h * (colony ? 0.22 : 0.72) + j * h * 0.18,
          z,
          r * ((f % 3) + 1) * 0.11,
          reach,
          r * ((f % 4) + 1) * 0.094,
          a,
          ((f % 8) - 3) * 0.35,
          35 + j * 16,
        );
        if ([0, 3, 6, 8, 11, 14].includes(f))
          part(
            "gem",
            x,
            h * (colony ? 0.22 : 0.72) + j * h * 0.18 + reach * 0.45,
            z,
            0.14,
            0.2,
            0.14,
            0,
            0,
            105,
          );
      });
    }
    if (f === 4 || f === 10) part("cap", 0, h * 1.15, 0, r, h * 0.32, r);
  } else if (f < 24) {
    const width = [0.32, 0.48, 1.25, 0.38, 0.7, 0.22, 0.68, 0.55][f - 16] * r;
    part(f === 22 ? "cap" : "leaf", 0, 0.53 * h, 0, width, 0.32 * h, r);
    for (const side of [-1, 1]) {
      for (let j = 0; j < (f % 4) + 1; j++)
        part(
          f === 18 || f === 20 ? "leaf" : "stem",
          side * width,
          h * 0.32,
          (j - (f % 4) / 2) * 0.42,
          r * 0.09,
          h * 0.77,
          r * 0.13,
          side * 1.57,
          f === 18 ? 1.46 : 0.38,
          45,
        );
      part(
        "gem",
        side * width * 0.48,
        h * 0.66,
        r * 0.77,
        0.084,
        0.084,
        0.084,
        0,
        0,
        150,
      );
    }
    part(
      f % 2 ? "cone" : "leaf",
      0,
      h * 0.64,
      -r,
      0.12,
      h * 0.45,
      0.18,
      0,
      -1.1,
      60,
    );
  } else {
    const H = h * 3,
      R = r * 2;
    if (f === 24 || f === 29) {
      for (const s of [-1, 1]) part("box", s * R, H / 2, 0, 0.48, H, 0.56);
      part(
        f === 24 ? "ring" : "box",
        0,
        H,
        0,
        f === 24 ? R : 2 * R + 0.5,
        f === 24 ? R : 0.5,
        0.55,
        0,
        0,
        50,
      );
    } else {
      part("stem", 0, H / 2, 0, R * 0.27, H, R * 0.27);
      for (let j = 0; j < d.whorls; j++)
        part(
          ["box", "cone", "gem", "ring", "cap", "box", "stem", "leaf"][f - 24],
          0,
          (H * (j + 1)) / d.whorls,
          0,
          R * (1 - j * 0.1),
          H * 0.31,
          R,
          j * 0.6,
          0,
          35 * j,
        );
      circle(n, R, (x, z, a) =>
        part(
          f === 30 ? "leaf" : "box",
          x,
          H * 0.53,
          z,
          0.33,
          H * (f === 27 ? 0.33 : 1),
          0.35,
          a,
          (f - 27) * 0.2,
          60,
        ),
      );
    }
  }
  return p;
}
export function planet(id) {
  if (!Number.isInteger(id) || id < 0 || id >= 10000)
    throw RangeError("planet");
  const rand = createSeededRandom("world/" + id),
    biome = id % 16,
    offset = (Math.floor(id / 16) * 769) % 4096;
  return {
    id,
    name: biomes[biome] + " " + String(id + 1).padStart(5, "0"),
    biome,
    hue: hue[biome],
    water: 0.18 + rand() * 0.66,
    heat: rand(),
    relief: 2 + rand() * 6,
    frequency: 0.03 + rand() * 0.08,
    phase: rand() * tau,
    orbit: rand() * tau,
    designs: range(
      4,
      (g) => biome * 32 + g * 8 + ((Math.floor(offset / 8 ** g) + g * 3) % 8),
    ),
    food: 400 + Math.floor(rand() * 600),
    herd: 10 + Math.floor(rand() * 70),
    nutrient: 0.6 + rand() * 0.4,
  };
}
export function climate(w, steps = 1) {
  if (!Number.isInteger(steps) || steps < 0 || steps > 4096)
    throw RangeError("duration");
  let { food, herd, nutrient } = w;
  for (let j = 0; j < steps; j++) {
    const consumed = Math.min(
      food * 0.4,
      herd * (0.09 + 0.04 * designs[w.designs[2]].speed),
    );
    const decay = herd * (0.038 + w.heat * 0.014);
    food = Math.max(
      0.2,
      food + food * 0.15 * nutrient * w.water * (1 - food / 1200) - consumed,
    );
    herd = Math.max(0.1, herd + consumed * 0.42 - decay);
    nutrient = clamp(
      nutrient + 0.013 * w.water + 0.003 * decay - food * 0.000015,
    );
  }
  return { ...w, food, herd, nutrient };
}
export function ground(w, x, z) {
  const a = x * w.frequency,
    b = z * w.frequency,
    q = w.phase;
  return (
    (1 - Math.exp(-0.002 * (x * x + z * z))) *
    w.relief *
    (Math.sin(a + q) * Math.cos(b) +
      0.32 * Math.sin(2 * a - b + q) +
      0.1 * Math.sin(5 * b + 3 * a))
  );
}
function candidates(w, i, j) {
  const rand = createSeededRandom([w.id, i, j].join("/")),
    items = [];
  for (let k = 0; k < 29; k++) {
    const x = (i + rand() - 0.5) * 40,
      z = (j + rand() - 0.5) * 40;
    if (Math.hypot(x, z) < 6) continue;
    const g = k < 4 ? k : rand() < 0.62 ? 0 : rand() < 0.65 ? 1 : 2;
    const chance = rand();
    const u = rand(),
      size = (0.47 + rand()) * (g === 3 ? 1.4 : 0.86);
    if (k >= 4 && chance > (g === 2 ? w.herd / 78 : w.food / 700)) continue;
    items.push({
      key: [w.id, i, j, k].join("/"),
      id: w.designs[g],
      x,
      z,
      size,
      u,
    });
  }
  return items;
}
// Resolve occupancy against the same border cells regardless of approach.
// Colony expansion, plant cover and structural footprints use one clearance rule.
export function patch(w, i, j, cache = new Map()) {
  const cell = (x, z) => {
    const key = [w.id, x, z].join("/");
    if (!cache.has(key)) cache.set(key, candidates(w, x, z));
    return cache.get(key);
  };
  const neighbors = [];
  for (let x = i - 1; x <= i + 1; x++)
    for (let z = j - 1; z <= j + 1; z++) neighbors.push(...cell(x, z));
  return cell(i, j).map((item) => {
    const d = designs[item.id];
    if (d.role === "consumer") return item;
    const close = neighbors.filter(
      (other) =>
        other !== item &&
        designs[other.id].role !== "consumer" &&
        Math.abs(other.x - item.x) < 9 &&
        Math.abs(other.z - item.z) < 9,
    );
    const spacing = Math.min(
      ...close.map((b) => {
        const r = Math.hypot(b.x - item.x, b.z - item.z) || 0.001;
        return room(item, [b], (b.x - item.x) / r, (b.z - item.z) / r, 0.08);
      }),
    );
    const footprint = d.reach * (d.role === "structure" ? 2 : 1);
    return {
      ...item,
      size: Math.min(item.size, Math.max(0.18, spacing / footprint)),
    };
  });
}
export function pose(w, item, t) {
  const d = designs[item.id],
    moving = d.role === "consumer",
    a = t * d.speed + item.u * tau;
  const x = item.x + (moving ? Math.sin(a) * 3 : 0),
    z = item.z + (moving ? Math.cos(a) * 3 : 0);
  const y =
    ground(w, x, z) +
    (moving
      ? 0.3 +
        Math.abs(Math.sin(a * 3)) * 0.4 +
        ([18, 20, 23].includes(d.form) ? 2 : 0)
      : 0);
  return {
    x,
    y,
    z,
    yaw: moving ? a + Math.PI / 2 : item.u * tau,
    size:
      item.size *
      (moving || d.role === "structure" ? 1 : 0.6 + 0.5 * w.nutrient),
  };
}
export const worldKit = {
  id: "world",
  version: "1",
  inputs: { id: "integer" },
  outputs: { world: "object" },
  execute: ({ id }) => ({ world: planet(id) }),
};
export const atlas = {
  id: "atlas",
  kind: "producer",
  version: "1",
  inputs: worldKit.inputs,
  outputs: worldKit.outputs,
  steps: [
    { id: "build", use: "world", version: "1", bind: { id: "input.id" } },
  ],
  publish: { world: "build.world" },
};

// Resolve each variant through the same typed producer contract. The
// design inventory is addressable without duplicating the kit registry.
export const suppliers = designs.map((d) => ({
  id: "form-" + d.id,
  version: "1",
  pure: true,
  inputs: { age: "number" },
  outputs: { parts: "array" },
  execute({ age }) {
    if (!Number.isFinite(age) || age <= 0 || age > 1) throw RangeError("age");
    return { parts: assemble(d.id, age) };
  },
}));
export function blueprint(id) {
  const op = suppliers[id];
  if (!op) throw RangeError("design");
  return {
    id: "design-" + id,
    version: "1",
    kind: "producer",
    inputs: op.inputs,
    outputs: op.outputs,
    steps: [
      {
        id: "shape",
        use: op.id,
        version: op.version,
        bind: { age: "input.age" },
      },
    ],
    publish: { parts: "shape.parts" },
  };
}
