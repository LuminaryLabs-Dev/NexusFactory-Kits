"use strict";
// Small literal vocabulary for the standalone UI. Workers can supply exact contracts directly.
const terms = {
  centroid: /\bcentroid\b/,
  hull: /\b(convex hull|boundary|enclosure)\b/,
  area: /\barea\b/,
  perimeter: /\bperimeter\b/,
  treeLength: /\b(minimum spanning tree|spanning tree|mst)\b/,
  tourLength: /\b(loop|closed route|tour|round trip)\b/,
  assignment:
    /\b(coverage|cover|assignments?|nearest|radius|centers?|centres?)\b/,
  radius: /\b(coverage|cover|radius|centers?|centres?)\b/,
  groups: /\b(groups?|clusters?|partitions?)\b/,
  loads: /\b(loads?|totals by group)\b/,
  mean: /\b(mean|average)\b/,
  median: /\bmedian\b/,
  variance: /\bvariance\b/,
  deviation: /\b(deviation|stddev)\b/,
  zScores: /\bz[- ]?scores?\b/,
  outliers: /\boutliers?\b/,
  smooth: /\b(smooth|moving average|rolling mean)\b/,
  deltas: /\b(differences|deltas)\b/,
  cumulative: /\b(cumulative|running total)\b/,
  peaks: /\bpeaks?\b/,
  range: /\brange\b/,
  trend: /\b(trend|regression)\b/,
  finish:
    /\b(machines?|workers?|lanes?|crews?|scheduling|schedule|makespan|deadline)\b/,
};
export default (text) => {
  if (typeof text !== "string" || text.length > 1200)
    throw Error("Expected a short goal");
  const s = text.toLowerCase(),
    outputs = Object.keys(terms).filter((k) => terms[k].test(s)),
    limits = {},
    bindings = {};
  if (
    !outputs.length ||
    /\b(without|except|excluding|at least|more than|under|less than)\b/.test(s)
  )
    throw Error(
      "Use an explicit contract for this request. Only inclusive upper bounds are supported.",
    );
  const patterns = {
    k: /(\d+)\s+(?:existing )?(?:centers?|centres?|groups?|clusters?)\b/,
    lanes: /(\d+)\s+(?:identical )?(?:machines?|workers?|lanes?|crews?)\b/,
    window: /window\s*(?:of )?(\d+)/,
    threshold: /threshold\s*(\d+(?:\.\d+)?)/,
  };
  for (const [k, r] of Object.entries(patterns)) {
    const m = s.match(r);
    if (m) bindings[k] = +m[1];
  }
  for (const [k, words] of Object.entries({
    radius: "radius|within radius",
    finish: "finish|deadline|makespan",
    tourLength: "tour length|loop length",
    maxLoad: "max load",
  })) {
    const m = s.match(
      new RegExp(
        "(?:" +
          words +
          ")\\s*(?:(?:of|<=|at most|by|:|≤)\\s*)?(\\d+(?:\\.\\d+)?)",
      ),
    );
    if (m) limits[k] = +m[1];
  }
  if (/\bwithin\s+\d/.test(s) && outputs.includes("radius"))
    limits.radius = +s.match(/within\s+(\d+(?:\.\d+)?)/)[1];
  const jobSource = /schedule (?:the )?(group|cluster) (loads|totals)/.test(s)
    ? "loads"
    : "values";
  return { outputs, limits, bindings, jobSource };
};
