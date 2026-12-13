import { add, sub, scale, length, normalize, cross, dot } from "./geometry.js";

// A fit compares corresponding samples around a closed joint, in world units.
export function fit({ rim, target, tolerance = 1e-4, repair = false }) {
  for (const loop of [rim, target])
    if (
      !Array.isArray(loop) ||
      loop.length < 3 ||
      loop.length > 4096 ||
      !loop.every(
        (p) =>
          Array.isArray(p) &&
          p.length === 3 &&
          p.every((x) => Number.isFinite(x) && Math.abs(x) < 1e8),
      )
    )
      throw Error("Expected 3–4096 finite 3D samples");
  if (
    rim.length !== target.length ||
    !Number.isFinite(tolerance) ||
    tolerance < 0
  )
    throw Error("Mismatched rim or invalid tolerance");
  const normal = (points) =>
    normalize(
      points.reduce(
        (s, p, i) => add(s, cross(p, points[(i + 1) % points.length])),
        [0, 0, 0],
      ),
    );
  const n = normal(target);
  normal(rim);
  const points = repair ? structuredClone(target) : rim;
  const gaps = points.map((p, i) => length(sub(p, target[i])));
  const maximum = Math.max(...gaps);
  return {
    points,
    normal: n,
    gaps,
    maximum,
    worst: gaps.indexOf(maximum),
    signed: points.map((p, i) => dot(n, sub(p, target[i]))),
    pass: maximum <= tolerance,
  };
}
export function alignSupport({ point, origin, normal }) {
  for (const p of [point, origin, normal])
    if (!Array.isArray(p) || p.length !== 3 || !p.every(Number.isFinite))
      throw Error("Expected finite XYZ");
  const n = normalize(normal),
    gap = dot(sub(point, origin), n);
  return { gap, point: sub(point, scale(n, gap)), normal: n };
}
