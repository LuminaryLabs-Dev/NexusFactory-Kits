"use strict";
// The same deterministic factory runs in the browser and in Node.
const Factory = (() => {
  const W = 77,
    H = 47,
    N = W * H,
    X = (i) => i % W,
    Y = (i) => Math.floor(i / W);
  const dist = (a, b) => Math.hypot(X(a) - X(b), Y(a) - Y(b));
  const ids = (n) => Array.from({ length: n }, (_, i) => i),
    cells = ids(N);
  const neighbors = (i) =>
    [i - 1, i + 1, i - W, i + W].filter(
      (j) => j >= 0 && j < N && dist(i, j) === 1,
    );
  function random(seed) {
    let x = seed >>> 0;
    return () => {
      x = (x + 0x6d2b79f5) | 0;
      let z = Math.imul(x ^ (x >>> 15), 1 | x);
      z ^= z + Math.imul(z ^ (z >>> 7), 61 | z);
      return ((z ^ (z >>> 14)) >>> 0) / 4294967296;
    };
  }
  function hash(s) {
    let h = 2166136261;
    for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
    return h >>> 0;
  }
  function integer(n, a, b, label) {
    if (!Number.isInteger(n) || n < a || n > b)
      throw Error(label + " must be " + a + "–" + b + ".");
    return n;
  }
  const types = ["landscape", "network", "maze", "schedule", "unknown"];
  const features = [
    "trees",
    "island",
    "trail",
    "dense",
    "sparse",
    "wide",
    "winding",
    "short",
    "redundant",
    "fast",
  ];
  const root = {
    landscape: "landscape",
    maze: "puzzle",
    network: "transport",
    schedule: "workload",
  };
  const lex = {
    schedule:
      /\b(schedule|scheduling|jobs?|workers?|machines?|shifts?|workstations?|timetable|production line)\b/,
    maze: /\b(maze|mazes|labyrinth|labyrinths)\b/,
    network:
      /\b(hubs?|delivery|deliveries|freight|depots?|ports?|towns?|roads?|network|villages?|stations?|logistics|cities|warehouses?)\b/,
    landscape:
      /\b(forests?|woods?|woodlands?|trees?|islands?|maps?|landscape|terrain|trails?|paths?|meadow|grove|pines?|hill[s]?)\b/,
  };
  const words = {
    trees:
      /\b(trees?|woods?|woodlands?|forests?|grove|pines?|overgrown|wooded|forested)\b/,
    island: /\b(islands?|coastal|coast|ocean|sea)\b/,
    trail: /\b(trails?|paths?|walkable|hiking|traversable|crossing|walkway)\b/,
    dense: /\b(dense|thick|lush|overgrown|crowded|packed)\b/,
    sparse: /\b(sparse|thin|scattered|few|open|lightly)\b/,
    wide: /\b(wide|broad|spacious)\b/,
    winding:
      /\b(twisty|winding|hard|difficult|long|meandering|challenging|twisting|tortuous)\b/,
    short: /\b(short|easy|simple|direct|straight|quick)\b/,
    redundant:
      /\b(redundant|resilient|backup|loop|ring|circular|broken link|alternate)\b/,
    fast: /\b(fast|efficient|balanced|balance|quick|shortest|optimized)\b/,
  };
  const supported = {
    landscape: features.slice(0, 8),
    network: [
      "island",
      "trees",
      "dense",
      "sparse",
      "redundant",
      "wide",
      "short",
    ],
    maze: ["short", "winding"],
    schedule: ["fast"],
  };
  function parse(text, advice = null) {
    if (typeof text !== "string" || !text.trim() || text.length > 500)
      throw Error("Use 1–500 characters.");
    let s = text.toLowerCase(),
      hits = Object.keys(lex).filter((k) => lex[k].test(s));
    if (
      hits.includes("schedule") &&
      hits.includes("network") &&
      /jobs?|workers?|machines?/.test(s)
    )
      hits = hits.filter((k) => k !== "network");
    if (hits.filter((x) => x !== "landscape").length > 1)
      throw Error(
        "Separate the maze, network or scheduling goals into individual runs.",
      );
    const clues = {
      landscape:
        /canopy|flora|conifer|greenery|thicket|vegetation|jungle|rainforest|sapling|oak|cedar|landmass|foothill|alpine|hillside|footpath|woodlot/,
      network:
        /shipping|transit|transport|connect|rail|motorway|highway|routes|supply|goods/,
      schedule:
        /task|order|assign|queue|batches|assembly line|crews|dispatch|workload/,
      maze: /puzzle|corridor|passage|escape|twist|hallway/,
    };
    const a = advice?.kind,
      k =
        types.includes(a) &&
        a !== "unknown" &&
        (hits[0] === a || (!hits.length && clues[a].test(s)))
          ? a
          : hits[0];
    if (!root[k] || !types.includes(k))
      throw Error(
        "No compatible factory. Try a landscape, delivery network, maze or production schedule.",
      );
    let flags = supported[k].filter((f) => words[f].test(s));
    if (
      k === "landscape" &&
      !flags.includes("trees") &&
      /canopy|flora|conifer|greenery|thicket|vegetation|jungle|rainforest|sapling|oak|cedar|woodlot/.test(
        s,
      )
    )
      flags.push("trees");
    if (k === "landscape" && !flags.includes("trail") && /footpath/.test(s))
      flags.push("trail");
    if (/\b(no|without) (any )?(trees|forest|woods)\b/.test(s))
      flags = flags.filter((f) => !["trees", "dense", "sparse"].includes(f));
    if (/\b(no|without) (a |any )?(path|trail|paths|trails)\b/.test(s))
      flags = flags.filter(
        (f) => !["trail", "wide", "short", "winding"].includes(f),
      );
    if (
      (flags.includes("dense") && flags.includes("sparse")) ||
      (flags.includes("winding") && flags.includes("short"))
    )
      throw Error("Conflicting density or route requirements.");
    const has = (f) => flags.includes(f);
    if (
      k === "landscape" &&
      ["short", "winding", "wide"].some(has) &&
      !has("trail")
    )
      flags.push("trail");
    if (["dense", "sparse"].some(has) && !has("trees")) flags.push("trees");
    const num = (re, d) => (re.test(s) ? Number(s.match(re)[1]) : d);
    const spec = { kind: k, features: flags.sort() };
    if (/\d+\s*(?:oak |pine )?trees?\b/.test(s))
      throw Error(
        "Use a tree coverage percentage instead of an exact tree count.",
      );
    if (k === "network")
      spec.count = integer(
        num(
          /(\d+)[ -]*(?:[a-z]+ ){0,2}(?:hub|town|port|warehouse|station|depot|village|node|stop|cit)/,
          7,
        ),
        2,
        20,
        "Sites",
      );
    if (k === "network" && has("redundant") && spec.count < 3)
      throw Error("A backup loop needs at least 3 sites.");
    if (has("trees"))
      spec.density = integer(
        num(/(\d+)\s*%/, has("dense") ? 32 : has("sparse") ? 7 : 18),
        1,
        70,
        "Tree coverage",
      );
    if (k === "schedule") {
      spec.lanes = integer(
        num(
          /(\d+)\s*(?:workers?|machines?|workstations?|crews?|lanes?|assembly lines?)/,
          3,
        ),
        1,
        12,
        "Machines",
      );
      const times = s
        .match(/(?:durations?|times?)\s*[:=]?\s*([\d, ]+)/)?.[1]
        ?.trim()
        .split(/[, ]+/)
        .filter(Boolean)
        .map((x) => integer(+x, 1, 1000, "Duration"));
      spec.count = integer(
        num(/(\d+)\s*(?:tasks?|jobs?|orders?|batches)/, times?.length ?? 12),
        1,
        80,
        "Jobs",
      );
      if (times) {
        if (times.length !== spec.count)
          throw Error("Give one duration per job.");
        spec.times = times;
      }
      spec.deadline = num(/(?:under|within|deadline|by)\s*(\d+)/, null);
      if (/under\s*\d+/.test(s)) spec.deadline--;
    }
    return spec;
  }
  // An operator supplies one named data type. Dependencies are requested backwards.
  const registry = [];
  function op(id, out, needs, run) {
    registry.push({ id, out, needs, run });
  }
  function defaults(p) {
    const f = (v) => p.features.includes(v),
      route = p.kind === "network" || f("trail");
    return {
      surface: f("island") ? "radial-coast" : "rolling-hills",
      trees: f("trees") ? "bernoulli" : "empty",
      edges: "nearest",
      path: f("winding") ? "meander" : "least-cost",
      width: 0,
      maze: "depth-first",
      order: "in-order",
      placement: "cyclic",
      variant: 0,
      route,
    };
  }
  function compile(spec, config) {
    const seq = [],
      seen = new Set(),
      active = new Set();
    const pick = {
      elevation: config.surface,
      vegetation: config.trees,
      links: config.edges,
      roads: config.path,
      corridors: config.maze,
      queue: config.order,
      allocation: config.placement,
      landscape: config.route ? "traversable-land" : "open-land",
    };
    function get(slot) {
      if (active.has(slot)) throw Error("Cycle at " + slot);
      if (seen.has(slot)) return;
      const op = registry.find(
        (o) => o.out === slot && (!pick[slot] || pick[slot] === o.id),
      );
      if (!op) throw Error("Missing producer for " + slot);
      active.add(slot);
      op.needs.forEach(get);
      active.delete(slot);
      seen.add(slot);
      seq.push(op);
    }
    get(root[spec.kind]);
    return seq;
  }
  function field(rand) {
    const layers = [20, 10, 5, 2].map((s) => {
      const r = ids((Math.ceil(W / s) + 2) * (Math.ceil(H / s) + 2)).map(
          () => rand() - 0.5,
        ),
        stride = Math.ceil(W / s) + 2;
      const blend = (a, b, t) => a + (b - a) * t * t * (3 - 2 * t);
      return (i) => {
        let x = X(i) / s,
          y = Y(i) / s,
          b = Math.floor(x) + Math.floor(y) * stride;
        return blend(
          blend(r[b], r[b + 1], x % 1),
          blend(r[b + stride], r[b + stride + 1], x % 1),
          y % 1,
        );
      };
    });
    return cells.map((i) =>
      layers.reduce((v, g, k) => v + g(i) * 0.56 ** k, 0),
    );
  }
  op("value-noise", "field", [], (c) => field(c.rand));
  op("radial-coast", "elevation", ["field"], (c) =>
    cells.map((i) =>
      Math.min(
        (Math.min(X(i), W - 1 - X(i), Y(i), H - 1 - Y(i)) - 1.5) * 0.07,
        0.71 -
          Math.hypot((X(i) - 38) / 42, (Y(i) - 23) / 25) +
          c.field[i] * 0.34,
      ),
    ),
  );
  op("rolling-hills", "elevation", ["field"], (c) =>
    c.field.map((v) => 0.45 + 0.4 * v),
  );
  op("land-mask", "land", ["elevation"], (c) =>
    cells.filter((i) => c.elevation[i] > 0),
  );
  op("farthest-point", "sites", ["land"], (c) => {
    const n = c.spec.count || 2,
      points = c.land.filter(
        (i) =>
          X(i) > 2 &&
          X(i) < W - 3 &&
          Y(i) > 2 &&
          Y(i) < H - 3 &&
          c.elevation[i] > 0.065,
      );
    if (c.spec.features.includes("winding")) {
      return [W * 23 + 20, W * 23 + 56].map((target) =>
        points.reduce((b, x) => (dist(x, target) < dist(b, target) ? x : b)),
      );
    }
    const seeds = [points[Math.floor(points.length * c.rand())]];
    for (let k = 1; k <= n; k++) {
      const next = points.reduce((b, x) =>
        Math.min(...seeds.map((y) => dist(x, y))) >
        Math.min(...seeds.map((y) => dist(b, y)))
          ? x
          : b,
      );
      seeds.push(next);
      if (k === 1) seeds.shift();
    }
    return seeds;
  });
  op("nearest", "links", ["sites"], (c) => {
    const a = c.sites,
      es = new Map();
    a.forEach((x) => {
      let y = a
        .filter((z) => z !== x)
        .sort((u, v) => dist(u, x) - dist(v, x))[0];
      es.set(Math.min(x, y) + "/" + Math.max(x, y), [x, y]);
    });
    return [...es.values()];
  });
  op("prim", "links", ["sites"], (c) => {
    let a = c.sites.slice(0, 1),
      b = c.sites.slice(1),
      es = [];
    while (b.length) {
      let [x, y] = a
        .flatMap((x) => b.map((y) => [x, y]))
        .sort(([i, j], [u, v]) => dist(i, j) - dist(u, v))[0];
      es.push([x, y]);
      b.splice(b.indexOf(y), 1);
      a.push(y);
    }
    return es;
  });
  op("tour", "links", ["sites"], (c) => {
    const b = c.sites.slice(),
      a = [b.shift()];
    while (b.length) {
      let x = a.at(-1);
      b.sort((u, v) => dist(x, u) - dist(x, v));
      a.push(b.shift());
    }
    return a.map((x, i) => [x, a[(i + 1) % a.length]]);
  });
  // Binary heap Dijkstra. Routing costs and independent reachability checks are separate.
  function shortest(a, b, cost) {
    const d = Array(N).fill(Infinity),
      prev = [],
      q = [[0, a]];
    d[a] = 0;
    while (q.length) {
      const [v, i] = q[0],
        last = q.pop();
      let t = 0;
      if (q.length) {
        while (t * 2 + 1 < q.length) {
          let l = t * 2 + 1;
          if (q[l + 1] && q[l + 1][0] < q[l][0]) l++;
          if (last[0] <= q[l][0]) break;
          q[t] = q[l];
          t = l;
        }
        q[t] = last;
      }
      if (v !== d[i]) continue;
      if (i === b) {
        const path = [b];
        while (path.at(-1) !== a) path.push(prev[path.at(-1)]);
        return path.reverse();
      }
      for (const j of neighbors(i)) {
        const w = v + cost(i, j);
        if (w >= d[j]) continue;
        d[j] = w;
        prev[j] = i;
        t = q.length;
        while (t && q[(t - 1) >> 1][0] > w) {
          q[t] = q[(t - 1) >> 1];
          t = (t - 1) >> 1;
        }
        q[t] = [w, j];
      }
    }
    return [];
  }
  for (const id of ["least-cost", "meander", "direct"])
    op(id, "roads", ["links", "elevation"], (c) =>
      c.links.map(([a, b]) => {
        const e = c.elevation;
        const cost = (i, j) =>
          1 +
          (id === "direct"
            ? 0
            : Math.abs(e[i] - e[j]) * 14 + (e[j] <= 0 ? 16 : 0));
        if (id !== "meander") return shortest(a, b, cost);
        const mid = c.land
          .filter((i) => dist(a, i) + dist(b, i) > dist(a, b) * 1.16)
          .sort(
            (i, j) =>
              Math.max(dist(a, i), dist(b, i)) -
              Math.max(dist(a, j), dist(b, j)),
          )[0];
        return mid === undefined
          ? shortest(a, b, cost)
          : shortest(a, mid, cost).concat(shortest(mid, b, cost).slice(1));
      }),
    );
  op("dilate", "reserve", ["roads"], (c) => {
    let a = new Set(c.roads.flat());
    for (let j = 0; j < c.config.width; j++)
      a = new Set([...a, ...[...a].flatMap(neighbors)]);
    return [...a];
  });
  op("empty", "vegetation", ["land"], () => []);
  for (const id of ["bernoulli", "exclusion"])
    op(
      id,
      "vegetation",
      id === "exclusion" ? ["land", "reserve"] : ["land"],
      (c) => {
        const avoid = new Set(id === "exclusion" ? c.reserve : []);
        return c.land.filter(
          (i) => !avoid.has(i) && c.rand() < c.spec.density / 100,
        );
      },
    );
  function map(c) {
    return {
      height: c.elevation.map(
        (x) => (Math.sign(x) * Math.ceil(Math.abs(x) * 10000)) / 10000,
      ),
      sites: c.sites || [],
      trees: c.vegetation,
      roads: c.roads || [],
      reserve: c.reserve || [],
    };
  }
  op("open-land", "landscape", ["vegetation"], map);
  op("traversable-land", "landscape", ["reserve", "vegetation"], map);
  op("routes", "transport", ["reserve", "vegetation"], map);
  op("odd-grid", "grid", [], () => cells.filter((i) => X(i) % 2 && Y(i) % 2));
  for (const name of ["depth-first", "random-frontier"])
    op(name, "corridors", ["grid"], (c) => {
      const a = new Set([c.grid[0]]),
        stack = [c.grid[0]],
        valid = new Set(c.grid);
      while (stack.length) {
        const index =
            name === "depth-first"
              ? stack.length - 1
              : Math.floor(c.rand() * stack.length),
          i = stack[index];
        const avail = [i - 2, i + 2, i - 2 * W, i + 2 * W].filter(
          (j) => valid.has(j) && dist(i, j) === 2 && !a.has(j),
        );
        if (!avail.length) {
          stack.splice(index, 1);
          continue;
        }
        const j = avail[Math.floor(c.rand() * avail.length)];
        a.add(j);
        a.add((i + j) / 2);
        stack.push(j);
      }
      return [...a];
    });
  op("solve", "puzzle", ["corridors"], (c) => {
    const open = new Set(c.corridors),
      sites = [c.grid[0], c.grid.at(-1)];
    return {
      open: c.corridors,
      sites,
      roads: [shortest(...sites, (i, j) => (open.has(j) ? 1 : Infinity))],
    };
  });
  op(
    "durations",
    "jobs",
    [],
    (c) =>
      c.spec.times ||
      ids(c.spec.count).map(() => 1 + Math.floor(c.rand() * 12)),
  );
  op("in-order", "queue", ["jobs"], (c) => ids(c.jobs.length));
  op("longest-first", "queue", ["jobs"], (c) =>
    ids(c.jobs.length).sort((i, j) => c.jobs[j] - c.jobs[i]),
  );
  for (const id of ["cyclic", "least-loaded"])
    op(id, "allocation", ["queue"], (c) => {
      let lanes = ids(c.spec.lanes).map(() => []),
        load = lanes.map(() => 0);
      c.queue.forEach((i, j) => {
        let l =
          id === "cyclic" ? j % lanes.length : load.indexOf(Math.min(...load));
        lanes[l].push({ id: i, start: load[l], length: c.jobs[i] });
        load[l] += c.jobs[i];
      });
      return lanes;
    });
  op("dispatch", "workload", ["allocation"], (c) => ({
    lanes: c.allocation,
    jobs: c.jobs,
  }));
  function generate(spec, seed, config) {
    const c = { spec, config },
      plan = compile(spec, config),
      trace = [];
    for (const o of plan) {
      c.rand = random(
        hash(
          seed +
            ":" +
            o.out +
            ":" +
            (o.out === "corridors" ? config.variant : 0),
        ),
      );
      const v = (c[o.out] = o.run(c));
      trace.push({
        id: o.id,
        out: o.out,
        inputs: o.needs,
        hash: hash(JSON.stringify(v)).toString(16),
      });
    }
    return { product: c[root[spec.kind]], trace };
  }

  // Simulate independently on the emitted artifact, not the planner's internal state.
  function flood(start, allowed, adj = neighbors) {
    const q = allowed(start) ? [start] : [],
      d = new Map(q.map((i) => [i, 0]));
    for (const i of q)
      for (const j of adj(i))
        if (!d.has(j) && allowed(j)) {
          d.set(j, d.get(i) + 1);
          q.push(j);
        }
    return d;
  }
  function evaluate(s, p) {
    const checks = [],
      has = (k) => s.features.includes(k);
    const check = (label, pass, value, repair) =>
      checks.push({
        label,
        pass: !!pass,
        value: String(value),
        repair: pass ? null : repair,
      });
    if (s.kind === "schedule") {
      const tasks = p.lanes.flat(),
        seen = new Set(tasks.map((j) => j.id));
      const valid =
        p.lanes.length === s.lanes &&
        tasks.length === s.count &&
        seen.size === s.count &&
        tasks.every(
          (j) => j.length === p.jobs[j.id] && j.length > 0 && j.start >= 0,
        );
      check("Jobs accounted for", valid, seen.size + " / " + s.count);
      check(
        "No overlap",
        p.lanes.every((row) =>
          row.every(
            (j, i) => !i || j.start >= row[i - 1].start + row[i - 1].length,
          ),
        ),
        p.lanes.length + " lanes",
      );
      const work = p.jobs.reduce((a, b) => a + b),
        bound = Math.max(...p.jobs, Math.ceil(work / s.lanes));
      const finish = Math.max(...tasks.map((j) => j.start + j.length)),
        limit = s.deadline ?? Math.ceil(bound * (has("fast") ? 1.1 : 1.18));
      check(
        "Completion time",
        finish <= limit,
        finish + " ≤ " + limit + " · lower bound " + bound,
        "balance",
      );
      return checks;
    }
    const [a, b] = p.sites;
    if (s.kind === "maze") {
      const open = new Set(p.open),
        d = flood(a, (i) => open.has(i)),
        len = d.get(b),
        path = p.roads[0];
      check(
        "Connected passages",
        d.size === open.size,
        d.size + " / " + open.size,
      );
      check(
        "Valid solution",
        path[0] === a &&
          path.at(-1) === b &&
          path.length === len + 1 &&
          path.every(
            (i, j) => open.has(i) && (!j || dist(path[j - 1], i) === 1),
          ),
        len + " steps",
      );
      const target = has("short") ? 150 : has("winding") ? 340 : 190;
      check(
        "Route length",
        has("short") ? len <= target : len >= target,
        len + (has("short") ? " ≤ " : " ≥ ") + target,
        "maze",
      );
      return checks;
    }
    const ground = new Set(cells.filter((i) => p.height[i] > 0)),
      trees = new Set(p.trees),
      reserve = new Set(p.reserve);
    const roads = new Set(p.roads.flat());
    check(
      "Terrain",
      ground.size > 100 && (!has("island") || ground.size < N * 0.8),
      Math.round((100 * ground.size) / N) + "% land",
    );
    if (has("trees")) {
      const cover =
        (trees.size /
          Math.max(1, [...ground].filter((i) => !reserve.has(i)).length)) *
        100;
      check(
        "Tree placement",
        [...trees].every((i) => ground.has(i)) &&
          Math.abs(cover - s.density) <= 5,
        cover.toFixed(1) + "% · target " + s.density + "%",
        "trees",
      );
    }
    if (has("island"))
      check(
        "Coastline",
        ![...ground].some(
          (i) => X(i) === 0 || X(i) === W - 1 || Y(i) === 0 || Y(i) === H - 1,
        ),
        "water boundary",
      );
    if (!p.sites.length) {
      if (s.kind === "network" || has("trail"))
        check("Endpoints", false, "missing");
      return checks;
    }
    check(
      "Sites on land",
      p.sites.length === (s.count || 2) && p.sites.every((i) => ground.has(i)),
      p.sites.length + " sites",
    );
    if (s.kind === "network") {
      const links = p.roads.map((path) => [path[0], path.at(-1)]);
      const reach = (skip) =>
        flood(
          a,
          (i) => p.sites.includes(i),
          (i) =>
            links.flatMap(([x, y], j) =>
              j === skip ? [] : x === i ? [y] : y === i ? [x] : [],
            ),
        ).size;
      check(
        "Connected graph",
        reach(-1) === s.count,
        reach(-1) + " / " + s.count,
        "connect",
      );
      if (has("redundant")) {
        const ok = links.filter((_, j) => reach(j) === s.count).length;
        check(
          "Single link failures",
          ok === links.length,
          ok + " / " + links.length + " recoverable",
          "loop",
        );
      }
    }
    const blocked = [...roads].filter((i) => trees.has(i)).length;
    check("Clear route", !blocked, blocked + " blocked cells", "trees");
    if (has("wide")) {
      const missing = [...roads].filter((i) =>
        neighbors(i).some((j) => !reserve.has(j) || trees.has(j)),
      ).length;
      check("Three-cell width", !missing, missing + " narrow cells", "widen");
    }
    const d = flood(a, (i) => roads.has(i) && !trees.has(i));
    check(
      "Walkable routes",
      p.sites.every((i) => d.has(i)),
      p.sites.filter((i) => d.has(i)).length + " / " + p.sites.length,
      blocked ? "trees" : "connect",
    );
    if (has("short") || has("winding")) {
      const ratios = p.roads.map(
        (r) =>
          (r.length - 1) /
          (Math.abs(X(r[0]) - X(r.at(-1))) + Math.abs(Y(r[0]) - Y(r.at(-1)))),
      );
      const ratio = has("short")
        ? Math.max(...ratios)
        : (d.get(b) ?? 0) / (Math.abs(X(a) - X(b)) + Math.abs(Y(a) - Y(b)));
      check(
        "Detour factor",
        has("short") ? ratio <= 1.1 : ratio >= 1.1,
        ratio.toFixed(2) + "× Manhattan distance",
        "route",
      );
    }
    return checks;
  }
  function* fixes(r, s, c) {
    if (r === "trees" && c.route) yield { trees: "exclusion" };
    if (r === "connect" || r === "loop")
      yield { edges: s.features.includes("redundant") ? "tour" : "prim" };
    if (r === "widen") yield { width: 1 };
    if (r === "route")
      yield { path: s.features.includes("short") ? "direct" : "meander" };
    if (r === "balance") {
      yield { placement: "least-loaded" };
      yield { order: "longest-first" };
      yield { order: "longest-first", placement: "least-loaded" };
    }
    if (r === "maze") {
      if (s.features.includes("short")) yield { maze: "random-frontier" };
      for (let v = c.variant + 1; v <= 16; v++)
        yield {
          variant: v,
          maze: s.features.includes("short")
            ? "random-frontier"
            : "depth-first",
        };
    }
  }
  function run(text, options = {}) {
    const seed = integer(options.seed ?? 42, 0, 2147483647, "Seed"),
      budget = integer(options.budget ?? 12, 1, 24, "Attempts");
    const spec = parse(text, options.advice),
      key = "mini/1/" + JSON.stringify(spec),
      base = defaults(spec);
    const parent = options.template;
    let warm = parent?.key === key ? parent.config : null;
    if (
      !warm &&
      typeof parent?.key === "string" &&
      parent.key.startsWith("mini/1/") &&
      parent.config
    ) {
      const old = JSON.parse(parent.key.slice(7)),
        c = parent.config;
      if (old.kind === spec.kind) {
        warm = { ...base };
        if (base.route && base.trees !== "empty" && c.trees === "exclusion")
          warm.trees = "exclusion";
        if (base.route && spec.features.includes("wide") && c.width === 1)
          warm.width = 1;
        if (
          spec.kind === "network" &&
          c.edges === "prim" &&
          !spec.features.includes("redundant")
        )
          warm.edges = "prim";
        if (
          spec.kind === "network" &&
          c.edges === "tour" &&
          spec.features.includes("redundant")
        )
          warm.edges = "tour";
        if (spec.kind === "schedule") {
          if (c.order === "longest-first") warm.order = c.order;
          if (c.placement === "least-loaded") warm.placement = c.placement;
        }
      }
    }
    if (warm) {
      for (const k of Object.keys(base)) {
        const allowed = [
          base[k],
          ...[
            "trees",
            "connect",
            "loop",
            "widen",
            "route",
            "balance",
            "maze",
          ].flatMap((r) =>
            [...fixes(r, spec, base)]
              .map((p) => p[k])
              .filter((v) => v !== undefined),
          ),
        ];
        if (!allowed.includes(warm[k]))
          throw Error("Invalid template setting: " + k);
      }
      if (
        warm.trees === "exclusion" &&
        (!base.route || !spec.features.includes("trees"))
      )
        throw Error("Invalid exclusion mask");
    }
    const attempts = [],
      seen = new Set();
    let best = null;
    function attempt(config, change) {
      const sig = JSON.stringify(config);
      if (seen.has(sig)) return false;
      seen.add(sig);
      const { product, trace } = generate(spec, seed, config),
        checks = evaluate(spec, product);
      const failures = checks.filter((x) => !x.pass);
      const previous =
        best?.checks.filter((x) => x.pass).map((x) => x.label) || [];
      const accepted =
        !best ||
        (failures.length < best.failures &&
          !failures.some((x) => previous.includes(x.label)));
      const record = {
        config,
        change,
        trace,
        checks,
        failures: failures.length,
        accepted,
        hash: trace.at(-1).hash,
        index: attempts.length,
      };
      attempts.push(record);
      if (accepted) best = record;
      return accepted;
    }
    attempt(
      warm
        ? Object.fromEntries(Object.keys(base).map((k) => [k, warm[k]]))
        : base,
      warm
        ? parent.key === key
          ? "Reused template"
          : "Adapted template"
        : "First assembly",
    );
    if (warm && best.failures && attempts.length < budget)
      attempt(base, "Recheck defaults");
    while (best.failures && attempts.length < budget) {
      const prior = best;
      loop: for (const fail of prior.checks.filter((x) => !x.pass))
        for (const patch of fixes(fail.repair, spec, prior.config)) {
          if (attempts.length >= budget) break loop;
          const change = Object.entries(patch)
            .map(([k, v]) => k + " → " + v)
            .join(", ");
          if (attempt({ ...prior.config, ...patch }, change)) break loop;
        }
      if (best === prior) break;
    }
    const pass = !best.failures;
    return {
      version: 1,
      text,
      spec,
      seed,
      key,
      attempts,
      best: best.index,
      status: pass
        ? "passed"
        : attempts.length >= budget
          ? "budget exhausted"
          : "unresolved",
      template: pass ? { key, config: best.config } : null,
      product: generate(spec, seed, best.config).product,
    };
  }
  // Resolve a single operator in a seeded context without accepting executable input.
  function step(id, spec, seed) {
    const op = registry.find((x) => x.id === id),
      config = defaults(spec);
    const choices = {
      elevation: "surface",
      vegetation: "trees",
      links: "edges",
      roads: "path",
      corridors: "maze",
      queue: "order",
      allocation: "placement",
    };
    if (choices[op.out]) config[choices[op.out]] = id;
    if (id === "open-land") config.route = false;
    if (id === "traversable-land") config.route = true;
    const context = { spec, config },
      trace = [];
    for (const item of compile(spec, config)) {
      context.rand = random(hash(seed + ":" + item.out + ":0"));
      const result = (context[item.out] = item.run(context));
      trace.push(item.id);
      if (item.id === id)
        return { valid: true, trace, product: { [op.out]: result } };
    }
    throw Error("Operator not in this goal. Choose a compatible goal.");
  }
  return {
    step,
    operator: (id) => registry.find((o) => o.id === id),
    random,
    hash,
    run,
    parse,
    generate,
    evaluate,
    types,
    features,
    registry: registry.map(({ run, ...o }) => o),
    W,
    H,
    X,
    Y,
  };
})();
export default Factory;
