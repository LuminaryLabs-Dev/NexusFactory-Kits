"use strict";
// Cross-check emitted geometry, connectivity and job intervals without invoking any generator.
import { ids, sum, pairs, distance } from "./math.js";
const near = (x, y) =>
  Math.abs(x - y) <= 1e-8 * Math.max(1, Math.abs(x), Math.abs(y));
function verify(c, s) {
  const checks = [],
    check = (name, pass, value) => checks.push({ name, pass: !!pass, value });
  const pts = c.points || [],
    n = pts.length,
    valid = (i) => Number.isInteger(i) && i >= 0 && i < n;
  const dist = (a, b) => distance(pts[a], pts[b]);
  if (c.centers) {
    check(
      "distinct sites",
      new Set(c.centers).size === c.k &&
        c.centers.length === c.k &&
        c.centers.every(valid),
      c.centers.length,
    );
    if (c.assignment) {
      const real = pts.map((p, i) =>
        Math.min(...c.centers.map((j) => dist(i, j))),
      );
      check(
        "nearest assignments",
        c.assignment.length === n &&
          c.assignment.every(
            (j, i) => c.centers.includes(j) && near(dist(i, j), real[i]),
          ),
        n,
      );
      if (c.radius !== undefined)
        check("coverage radius", near(c.radius, Math.max(...real)), c.radius);
      if (c.groups)
        check(
          "complete partition",
          c.groups.flat().length === n &&
            new Set(c.groups.flat()).size === n &&
            c.groups.every((g, i) =>
              g.every((j) => c.assignment[j] === c.centers[i]),
            ),
          c.groups.length,
        );
      if (c.loads)
        check(
          "group totals",
          c.loads.every((v, i) =>
            near(
              v,
              sum(c.values.filter((_, j) => c.assignment[j] === c.centers[i])),
            ),
          ),
          sum(c.loads),
        );
    }
  }
  if (c.tree) {
    // Independent Kruskal minimum spanning tree.
    let parent = ids(n),
      total = 0,
      find = (i) => {
        while (i !== parent[i]) i = parent[i];
        return i;
      };
    const edges = ids(n)
      .flatMap((i) => ids(i).map((j) => [i, j, dist(i, j)]))
      .sort((a, b) => a[2] - b[2]);
    for (const [i, j, w] of edges)
      if (find(i) !== find(j)) {
        parent[find(i)] = find(j);
        total += w;
      }
    const used = new Set([0]);
    for (let k = 0; k < n; k++)
      for (const [i, j] of c.tree)
        if (used.has(i) || used.has(j)) {
          used.add(i);
          used.add(j);
        }
    const actual = sum(c.tree.map(([i, j]) => dist(i, j)));
    check(
      "connected acyclic minimum",
      used.size === n &&
        c.tree.length === n - 1 &&
        near(actual, total) &&
        (c.treeLength === undefined || near(actual, c.treeLength)),
      actual,
    );
  }
  if (c.tour) {
    const a = c.tour,
      cost = sum(pairs(a).map(([i, j]) => dist(i, j)));
    check(
      "closed tour",
      a.length === n + 1 &&
        new Set(a.slice(1)).size === n &&
        a[0] === a.at(-1) &&
        a.every(valid) &&
        (c.tourLength === undefined || near(cost, c.tourLength)),
      cost,
    );
  }
  if (c.hull) {
    const a = c.hull,
      e = pairs([...a, a[0]]);
    const cross = (i, j, [x, y]) =>
      (pts[j][0] - pts[i][0]) * (y - pts[i][1]) -
      (pts[j][1] - pts[i][1]) * (x - pts[i][0]);
    check(
      "convex enclosure",
      a.length >= 2 &&
        new Set(a).size === a.length &&
        e.every(([i, j]) => pts.every((q) => cross(i, j, q) >= -1e-7)),
      a.length,
    );
    if (c.area !== undefined)
      check(
        "triangulated area",
        near(c.area, sum(e.map(([i, j]) => cross(i, j, pts[a[0]]))) / 2),
        c.area,
      );
    if (c.perimeter !== undefined)
      check(
        "boundary length",
        near(c.perimeter, sum(e.map(([i, j]) => dist(i, j)))),
        c.perimeter,
      );
  }
  if (c.allocation) {
    const tasks = c.allocation.flat(),
      last = c.allocation.map((r) => sum(r.map((j) => j.length)));
    check(
      "exactly once",
      tasks.length === c.jobs.length &&
        new Set(tasks.map((j) => j.id)).size === tasks.length &&
        tasks.every((j) => c.jobs[j.id] === j.length && j.length > 0),
      tasks.length,
    );
    check(
      "machine intervals",
      c.lanes === c.allocation.length &&
        c.allocation.every((row) =>
          row.every(
            (j, i) =>
              j.start === (i ? row[i - 1].start + row[i - 1].length : 0),
          ),
        ) &&
        (c.finish === undefined || near(Math.max(...last), c.finish)),
      Math.max(...last),
    );
  }
  if (c.values) {
    if (c.mean !== undefined)
      check("mean", near(c.mean * c.values.length, sum(c.values)), c.mean);
    if (c.median !== undefined)
      check(
        "median rank",
        [1, -1].every(
          (sign) =>
            c.values.filter((v) => (v - c.median) * sign > 0).length <=
            c.values.length / 2,
        ),
        c.median,
      );
    if (c.variance !== undefined)
      check(
        "population spread",
        near(
          c.variance,
          sum(c.values.flatMap((x) => c.values.map((y) => (x - y) ** 2))) /
            (2 * c.values.length ** 2),
        ),
        c.variance,
      );
    if (c.smooth)
      check(
        "trailing window",
        c.smooth.every((v, i) =>
          near(
            v * Math.min(i + 1, c.window),
            sum(c.values.slice(Math.max(0, i - c.window + 1), i + 1)),
          ),
        ),
        c.window,
      );
    if (c.cumulative)
      check(
        "accumulated total",
        near(c.cumulative.at(-1), sum(c.values)),
        c.cumulative.at(-1),
      );
    if (c.trend)
      check(
        "regression residuals",
        near(
          c.trend.intercept + (c.trend.slope * (c.values.length - 1)) / 2,
          c.mean,
        ),
        c.trend.slope,
      );
  }
  for (const [field, limit] of Object.entries(s.limits)) {
    const value = field === "maxLoad" ? Math.max(...c.loads) : c[field];
    check(field + " <= " + limit, value <= limit + 1e-9, value);
  }
  check(
    "finite outputs",
    s.outputs.every(
      (k) => Object.hasOwn(c, k) && !JSON.stringify(c[k]).includes("null"),
    ),
    s.outputs.length,
  );
  return checks;
}
export default verify;
