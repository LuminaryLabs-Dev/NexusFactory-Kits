import { createSeededRandom } from "./foundation/random.js";
const bodies = [
  ["Mercury", 95, 3.8, 88, 0xaca292],
  ["Venus", 145, 7, 225, 0xffcb81],
  ["Earth", 211, 25, 365, 0x338baa],
  ["Mars", 283, 6, 687, 0xe17e4d],
  ["Jupiter", 405, 43, 4333, 0xe9b682],
  ["Saturn", 540, 35, 10759, 0xf5d393],
  ["Uranus", 690, 22, 30687, 0x82ddda],
  ["Neptune", 834, 21, 60190, 0x5688e0],
];
export const solar = {
  id: "solar-system",
  version: "1",
  kind: "producer",
  inputs: { seed: "string" },
  outputs: { world: "object" },
  steps: [
    { id: "layout", use: "orbits", version: "1", bind: { seed: "input.seed" } },
  ],
  publish: { world: "layout.value" },
};
export const orbits = {
  id: "orbits",
  version: "1",
  pure: true,
  inputs: solar.inputs,
  outputs: { value: "object" },
  execute({ seed }) {
    const rnd = createSeededRandom(seed);
    return {
      value: {
        seed,
        bodies: bodies.map(([name, distance, radius, period, color], i) => ({
          name,
          distance,
          radius,
          period,
          color,
          phase:
            [0.45, 2.4, 3.85, 1.3, 5.7, 2.82, 0.65, 4.37][i] + 0.16 * rnd(),
        })),
      },
    };
  },
};
export function position(body, days) {
  const a = body.phase + 2 * Math.PI * (days / body.period);
  return [body.distance * Math.cos(a), 0, body.distance * Math.sin(a)];
}

// Periodic 3D lattice sampled on a sphere, so the poles and seam agree.
export function terrain(seed, width = 960, height = 480) {
  const random = createSeededRandom(seed + ":relief"),
    lattice = Float32Array.from({ length: 65536 }, () => random() * 2 - 1);
  function noise(x, y, z) {
    const a = Math.floor(x),
      b = Math.floor(y),
      c = Math.floor(z);
    const ease = (t) => t * t * (3 - 2 * t),
      u = ease(x - a),
      v = ease(y - b),
      w = ease(z - c);
    function layer(k) {
      const i = a + 241 * b + 4093 * k;
      return (
        ((1 - u) * lattice[i & 65535] + u * lattice[(i + 1) & 65535]) *
          (1 - v) +
        ((1 - u) * lattice[(i + 241) & 65535] +
          u * lattice[(i + 242) & 65535]) *
          v
      );
    }
    return layer(c) * (1 - w) + layer(c + 1) * w;
  }
  const count = (width + 1) * (height + 1);
  const xyz = new Float32Array(count * 3),
    elevation = new Float32Array(count),
    index = new Uint32Array(width * height * 6);
  let cursor = 0;
  for (let j = 0; j <= height; j++) {
    const lat = (j / height - 0.5) * Math.PI,
      cos = Math.cos(lat),
      y = Math.sin(lat);
    for (let i = 0; i <= width; i++) {
      const lon = (i / width - 0.5) * 2 * Math.PI,
        x = cos * Math.sin(lon),
        z = cos * Math.cos(lon);
      const n = (f) => noise(x * f, y * f, z * f);
      const continent = n(3.2) + 0.32 * n(6.4) - 0.08;
      const local = Math.max(0, Math.min(1, (z - 0.35) * 4));
      const valley = Math.abs(y - 0.07 * Math.sin(14 * x));
      const range = Math.min(1, valley * 12);
      const ridge = 1 - Math.abs(n(11) + 0.35 * n(24));
      const detail = 0.23 * n(40) + 0.12 * n(85) + 0.055 * n(170);
      const h =
        (1 - local) * continent * 2 +
        local *
          (0.3 + 0.14 * n(7) + range * (1.85 * ridge ** 3 + 0.16 * n(4))) +
        detail * (0.4 + range);
      const id = j * (width + 1) + i,
        r = 25 + Math.max(0, h);
      xyz[id * 3] = x * r;
      xyz[id * 3 + 1] = y * r;
      xyz[id * 3 + 2] = z * r;
      elevation[id] = h;
      if (i < width && j < height) {
        const b = id + width + 1;
        index[cursor++] = id;
        index[cursor++] = id + 1;
        index[cursor++] = b;
        index[cursor++] = id + 1;
        index[cursor++] = b + 1;
        index[cursor++] = b;
      }
    }
  }
  return { xyz, index, elevation, width, height };
}

// Sample actual mesh triangles to avoid suspended trees on slopes.
export function forest(seed, { xyz, elevation, width, height }, emit) {
  const random = createSeededRandom(seed + ":forest");
  let total = 0;
  for (let row = 0; row < 36; row++)
    for (let col = 0; col < 48; col++) {
      const tile = new Float32Array(64 * 64 * 4);
      let n = 0;
      for (let i = 0; i < 4096; i++) {
        const u =
          (0.33 + ((col + ((i % 64) + random()) / 64) * 0.34) / 48) * width;
        const v =
          (0.25 + ((row + ((i >> 6) + random()) / 64) * 0.5) / 36) * height;
        const x = Math.floor(u),
          y = Math.floor(v),
          s = u - x,
          t = v - y;
        const a = y * (width + 1) + x,
          b = a + 1,
          c = a + width + 1;
        const d = s + t <= 1 ? a : c + 1,
          B = s + t <= 1 ? s : 1 - t,
          C = s + t <= 1 ? t : 1 - s,
          A = 1 - B - C;
        const h = A * elevation[d] + B * elevation[b] + C * elevation[c];
        if (
          h < 0.022 ||
          h > 1.05 + random() * 0.24 ||
          Math.abs(elevation[b] - elevation[c]) > 0.15 ||
          random() < 0.1
        )
          continue;
        for (let k = 0; k < 3; k++)
          tile[n++] =
            A * xyz[d * 3 + k] + B * xyz[b * 3 + k] + C * xyz[c * 3 + k];
        tile[n++] = 0.022 + 0.044 * random();
      }
      if (n) {
        for (let a = n - 4; a > 0; a -= 4) {
          const b = Math.floor(random() * (a / 4 + 1)) * 4;
          for (let k = 0; k < 4; k++) {
            const t = tile[a + k];
            tile[a + k] = tile[b + k];
            tile[b + k] = t;
          }
        }
        emit(tile.slice(0, n));
        total += n / 4;
      }
    }
  return total;
}
