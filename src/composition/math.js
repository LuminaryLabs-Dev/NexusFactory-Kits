"use strict";
// Operators are pure over the named inputs. Alternative producers return the same data type.
import mini from "./mini.js";
const ids = (n) => Array.from({ length: n }, (_, i) => i),
  sum = (a) => a.reduce((x, y) => x + y, 0);
const distance = ([x, y], [u, v]) => Math.hypot(x - u, y - v);
const nearest = (a, score) => a.reduce((b, x) => (score(x) < score(b) ? x : b));
const pairs = (a) => a.slice(1).map((v, i) => [a[i], v]);
const length = (a, d) => sum(pairs(a).map(([x, y]) => d[x][y]));
function farthest(d, k) {
  const a = [0];
  while (a.length < k)
    a.push(
      nearest(
        ids(d.length).filter((i) => !a.includes(i)),
        (i) => -Math.min(...a.map((j) => d[i][j])),
      ),
    );
  return a;
}
function choose(d, k) {
  let best = farthest(d, k),
    score = Infinity,
    visits = 0;
  function visit(a, i) {
    if (++visits > 50000) return;
    if (a.length === k) {
      let r = 0;
      for (const row of d) {
        let m = Infinity;
        for (const j of a) m = Math.min(m, row[j]);
        r = Math.max(r, m);
        if (r >= score) return;
      }
      if (r < score) {
        score = r;
        best = a;
      }
      return;
    }
    for (let j = i; j <= d.length - k + a.length && visits < 50000; j++)
      visit([...a, j], j + 1);
  }
  visit([], 0);
  return best;
}
function hull(p) {
  const sorted = ids(p.length).sort(
    (i, j) => p[i][0] - p[j][0] || p[i][1] - p[j][1],
  );
  function half(order) {
    const q = [];
    for (const i of order) {
      while (q.length >= 2) {
        const [[a, b], [c, d], [x, y]] = [p[q.at(-2)], p[q.at(-1)], p[i]];
        if ((c - a) * (y - b) > (d - b) * (x - a)) break;
        q.pop();
      }
      q.push(i);
    }
    return q.slice(0, -1);
  }
  return half(sorted).concat(half(sorted.reverse()));
}
function greedy(d, start = 0) {
  const route = [start],
    left = ids(d.length).filter((x) => x !== start);
  while (left.length) {
    const next = nearest(left, (i) => d[route.at(-1)][i]);
    route.push(next);
    left.splice(left.indexOf(next), 1);
  }
  return route.concat(start);
}
function improve(d) {
  const a = greedy(d);
  for (let pass = 0; pass < d.length; pass++) {
    let changed = false;
    for (let i = 1; i < a.length - 2; i++)
      for (let j = i + 1; j < a.length - 1; j++) {
        const [x, y, u, v] = [a[i - 1], a[i], a[j], a[j + 1]];
        if (d[x][u] + d[y][v] + 1e-9 < d[x][y] + d[u][v]) {
          a.splice(i, j - i + 1, ...a.slice(i, j + 1).reverse());
          changed = true;
        }
      }
    if (!changed) break;
  }
  return a;
}
function prim(d) {
  const a = [0],
    left = ids(d.length).slice(1),
    tree = [];
  while (left.length) {
    const [i, j] = nearest(
      a.flatMap((i) => left.map((j) => [i, j])),
      ([i, j]) => d[i][j],
    );
    tree.push([i, j]);
    a.push(j);
    left.splice(left.indexOf(j), 1);
  }
  return tree;
}
const ops = [];
function op(id, out, needs, run) {
  ops.push({ id, out, needs, run });
}
op("euclidean", "distances", ["points"], (c) =>
  c.points.map((p) => c.points.map((q) => distance(p, q))),
);
op("centroid", "centroid", ["points"], (c) =>
  [0, 1].map((i) => sum(c.points.map((p) => p[i])) / c.points.length),
);
op("monotone-chain", "hull", ["points"], (c) => hull(c.points));
op(
  "shoelace",
  "area",
  ["points", "hull"],
  (c) =>
    Math.abs(
      sum(
        pairs([...c.hull, c.hull[0]]).map(
          ([i, j]) =>
            c.points[i][0] * c.points[j][1] - c.points[i][1] * c.points[j][0],
        ),
      ),
    ) / 2,
);
op("perimeter", "perimeter", ["distances", "hull"], (c) =>
  length([...c.hull, c.hull[0]], c.distances),
);
op("prim-xy", "tree", ["distances"], (c) => prim(c.distances));
op("sum-edges", "treeLength", ["tree", "distances"], (c) =>
  sum(c.tree.map(([i, j]) => c.distances[i][j])),
);
op("nearest-tour", "tour", ["distances"], (c) => greedy(c.distances));
op("two-opt", "tour", ["distances"], (c) => improve(c.distances));
op("multi-start", "tour", ["distances"], (c) =>
  nearest(
    ids(c.distances.length).map((i) => greedy(c.distances, i)),
    (r) => length(r, c.distances),
  ),
);
op("path-length", "tourLength", ["tour", "distances"], (c) =>
  length(c.tour, c.distances),
);
op("first-k", "centers", ["points", "k"], (c) => ids(c.k));
op("maximin", "centers", ["distances", "k"], (c) => farthest(c.distances, c.k));
op("bounded-k-center", "centers", ["distances", "k"], (c) =>
  choose(c.distances, c.k),
);
op("voronoi", "assignment", ["centers", "distances"], (c) =>
  c.distances.map((r) => nearest(c.centers, (i) => r[i])),
);
op("service-distance", "radii", ["assignment", "distances"], (c) =>
  c.assignment.map((j, i) => c.distances[i][j]),
);
op("max-radius", "radius", ["radii"], (c) => Math.max(...c.radii));
op("partition", "groups", ["assignment", "centers"], (c) =>
  c.centers.map((j) =>
    ids(c.assignment.length).filter((i) => c.assignment[i] === j),
  ),
);
op("reduce-groups", "loads", ["groups", "values", "points"], (c) => {
  if (c.values.length !== c.points.length)
    throw Error("Supply one value per point");
  return c.groups.map((g) => sum(g.map((i) => c.values[i])));
});
op("sort-values", "ordered", ["values"], (c) =>
  [...c.values].sort((a, b) => a - b),
);
op(
  "arithmetic-mean",
  "mean",
  ["values"],
  (c) => sum(c.values) / c.values.length,
);
op(
  "median",
  "median",
  ["ordered"],
  (c) =>
    (c.ordered[Math.floor(c.ordered.length / 2)] +
      c.ordered[Math.floor((c.ordered.length - 1) / 2)]) /
    2,
);
op(
  "population-variance",
  "variance",
  ["mean", "values"],
  (c) => sum(c.values.map((x) => (x - c.mean) ** 2)) / c.values.length,
);
op("standard-deviation", "deviation", ["variance"], (c) =>
  Math.sqrt(c.variance),
);
op("z-score", "zScores", ["values", "mean", "deviation"], (c) =>
  c.values.map((x) => (c.deviation ? (x - c.mean) / c.deviation : 0)),
);
op("outlier-indices", "outliers", ["zScores", "threshold"], (c) =>
  ids(c.zScores.length).filter((i) => Math.abs(c.zScores[i]) >= c.threshold),
);
op("rolling-mean", "smooth", ["values", "window"], (c) =>
  c.values.map((_, i) => {
    const a = c.values.slice(Math.max(0, i + 1 - c.window), i + 1);
    return sum(a) / a.length;
  }),
);
op("first-difference", "deltas", ["values"], (c) =>
  pairs(c.values).map(([x, y]) => y - x),
);
op("prefix-sum", "cumulative", ["values"], (c) => {
  let s = 0;
  return c.values.map((x) => (s += x));
});
op("peak-detection", "peaks", ["smooth"], (c) =>
  ids(c.smooth.length).filter(
    (i) => c.smooth[i] > c.smooth[i - 1] && c.smooth[i] > c.smooth[i + 1],
  ),
);
op("extents", "range", ["ordered"], (c) => [c.ordered[0], c.ordered.at(-1)]);
op("least-squares", "trend", ["values", "mean"], (c) => {
  const mid = (c.values.length - 1) / 2,
    xx = sum(c.values.map((_, i) => (i - mid) ** 2));
  if (!xx) throw Error("Trend needs two samples");
  const slope = sum(c.values.map((x, i) => (x - c.mean) * (i - mid))) / xx;
  return { slope, intercept: c.mean - slope * mid };
});
op("group-duration", "jobs", ["loads"], (c) => c.loads);
op("sample-duration", "jobs", ["values"], (c) => c.values);
op("dispatch-time", "finish", ["allocation"], (c) =>
  Math.max(...c.allocation.flat().map((j) => j.start + j.length)),
);
for (const id of ["in-order", "longest-first", "cyclic", "least-loaded"]) {
  const o = mini.operator(id);
  ops.push({
    ...o,
    needs:
      id === "cyclic" || id === "least-loaded"
        ? ["queue", "jobs", "lanes"]
        : o.needs,
    run: (c) => o.run({ ...c, spec: { lanes: c.lanes } }),
  });
}
export { ops, ids, sum, distance, pairs };
