import { ops } from "./math.js";
import verify from "./check.js";
import mini from "./mini.js";
import { sha256Hex as sha256 } from "../foundation/hash.js";
const stable = (x) =>
  JSON.stringify(x, (_, v) =>
    v && typeof v === "object" && !Array.isArray(v)
      ? Object.fromEntries(
          Object.keys(v)
            .sort()
            .map((k) => [k, v[k]]),
        )
      : v,
  );
const hash = (x) => sha256(stable(x));
const revision = hash(["factory/1", ops.map((o) => o.id), mini.registry]);
const names = [...new Set(ops.map((o) => o.out))],
  slots = ["points", "values", "k", "lanes", "window", "threshold"];
const requireThat = (x, m) => {
  if (!x) throw Error(m);
};
const dict = (x) => x && typeof x === "object" && !Array.isArray(x);
function keys(x, allowed) {
  requireThat(dict(x), "Expected a JSON object");
  for (const k of Object.keys(x))
    requireThat(allowed.includes(k), "Unsupported field " + k);
}
function normalize(request) {
  keys(request, ["name", "outputs", "limits", "jobSource", "bindings"]);
  const {
    name = "factory",
    outputs,
    limits = {},
    jobSource = "values",
    bindings = {},
  } = request;
  requireThat(
    typeof name === "string" && /^[a-zA-Z0-9][a-zA-Z0-9 _-]{0,79}$/.test(name),
    "Invalid name",
  );
  requireThat(["values", "loads"].includes(jobSource), "Invalid jobSource");
  requireThat(
    Array.isArray(outputs) &&
      outputs.length &&
      outputs.length <= 40 &&
      outputs.every((x) => names.includes(x)),
    "Unknown output. See catalog",
  );
  keys(limits, [
    "radius",
    "finish",
    "tourLength",
    "treeLength",
    "area",
    "perimeter",
    "maxLoad",
  ]);
  for (const n of Object.values(limits))
    requireThat(Number.isFinite(n) && n >= 0, "Use nonnegative upper bounds");
  keys(bindings, ["k", "lanes", "window", "threshold"]);
  const targets = new Set(outputs);
  for (const k of Object.keys(limits))
    targets.add(k === "maxLoad" ? "loads" : k);
  if (targets.has("radius") || targets.has("assignment"))
    targets.add("centers");
  if (targets.has("finish")) targets.add("allocation");
  if (targets.has("treeLength")) targets.add("tree");
  if (targets.has("tourLength")) targets.add("tour");
  return { name, outputs: [...targets].sort(), limits, bindings, jobSource };
}
function graph(spec, choices = {}) {
  const built = new Set(),
    needed = new Set(),
    busy = new Set(),
    steps = [];
  function resolve(t) {
    if (built.has(t)) return;
    if (slots.includes(t)) {
      needed.add(t);
      return;
    }
    requireThat(!busy.has(t), "Dependency cycle at " + t);
    const options = ops.filter(
      (o) => o.out === t && (t !== "jobs" || o.needs[0] === spec.jobSource),
    );
    const op = choices[t]
      ? options.find((o) => o.id === choices[t])
      : options[0];
    requireThat(op, "No compatible producer for " + t);
    busy.add(t);
    op.needs.forEach(resolve);
    busy.delete(t);
    built.add(t);
    steps.push({
      out: t,
      id: op.id,
      needs: op.needs,
      alternatives: options.map((o) => o.id),
    });
  }
  spec.outputs.forEach(resolve);
  for (const k of Object.keys(spec.bindings))
    requireThat(needed.has(k), "Unused binding " + k);
  return {
    inputs: [...needed].filter((k) => !Object.hasOwn(spec.bindings, k)).sort(),
    steps,
  };
}
function inputs(plan, spec, data) {
  keys(data, plan.inputs);
  for (const k of plan.inputs)
    requireThat(Object.hasOwn(data, k), "Missing input " + k);
  const c = { ...data, ...spec.bindings },
    num = (x) => Number.isFinite(x) && Math.abs(x) <= 1e6;
  if ("points" in c) {
    requireThat(
      Array.isArray(c.points) &&
        c.points.length >= 2 &&
        c.points.length <= 64 &&
        c.points.every(
          (p) => Array.isArray(p) && p.length === 2 && p.every(num),
        ),
      "Use 2–64 finite [x,y] pairs within ±1000000",
    );
    requireThat(
      new Set(c.points.map((p) => p.join(","))).size === c.points.length,
      "Duplicate point",
    );
  }
  if ("values" in c)
    requireThat(
      Array.isArray(c.values) &&
        c.values.length &&
        c.values.length <= 256 &&
        c.values.every(num),
      "Use 1–256 numeric values within ±1000000",
    );
  for (const [k, n] of [
    ["k", c.points?.length],
    ["lanes", 32],
    ["window", c.values?.length],
  ])
    if (k in c)
      requireThat(
        Number.isInteger(c[k]) && c[k] >= 1 && c[k] <= n,
        "Invalid " + k,
      );
  if ("threshold" in c)
    requireThat(num(c.threshold) && c.threshold > 0, "Invalid threshold");
  if (plan.steps.some((x) => x.out === "jobs"))
    requireThat(
      c.values.every((x) => Number.isInteger(x) && x > 0),
      "Positive integer durations required",
    );
  return c;
}
function execute(plan, spec, data) {
  const ctx = inputs(plan, spec, data),
    trace = [];
  for (const { id, out, needs } of plan.steps) {
    const fn = ops.find((o) => o.id === id);
    const args = Object.fromEntries(needs.map((k) => [k, ctx[k]]));
    ctx[out] = fn.run(args);
    trace.push({ id, out, digest: hash(ctx[out]) });
  }
  const checks = verify(ctx, spec);
  const product = Object.fromEntries(spec.outputs.map((k) => [k, ctx[k]]));
  return {
    trace,
    checks,
    product,
    failures: checks.filter((t) => !t.pass).length,
  };
}
function seal(spec, plan, parent) {
  const core = { schema: "nexusfactory/2", revision, spec, plan, parent };
  return { ...core, id: hash(core) };
}
function readFactory(f) {
  requireThat(
    dict(f) && f.revision === revision,
    "Incompatible factory revision",
  );
  const spec = normalize(f.spec),
    choices = Object.fromEntries(f.plan.steps.map((o) => [o.out, o.id]));
  const expected = seal(spec, graph(spec, choices), f.parent);
  requireThat(
    stable(expected) === stable(f),
    "Factory signature or graph mismatch",
  );
  return f;
}
function build(request, data, { parent = null, budget = 24 } = {}) {
  requireThat(
    Number.isInteger(budget) && budget >= 1 && budget <= 64,
    "Invalid budget",
  );
  const spec = normalize(request),
    base = graph(spec),
    preferred = {};
  if (parent) {
    readFactory(parent);
    for (const s of parent.plan.steps)
      if (
        base.steps.some((o) => o.out === s.out && o.alternatives.includes(s.id))
      )
        preferred[s.out] = s.id;
  }
  // Breadth-first substitutions search alternative graphs, including combinations of repairs.
  const pending = [preferred],
    seen = new Set(),
    attempts = [];
  let best = null;
  while (pending.length && attempts.length < budget) {
    const choices = pending.shift(),
      plan = graph(spec, choices),
      key = hash(plan);
    if (seen.has(key)) continue;
    seen.add(key);
    const { product, trace, checks, failures } = execute(plan, spec, data);
    const prev = best?.checks.filter((x) => x.pass).map((x) => x.name) || [];
    const accepted =
      !best ||
      (failures < best.failures &&
        !checks.some((x) => !x.pass && prev.includes(x.name)));
    const rec = {
      index: attempts.length,
      choices,
      checks,
      trace,
      failures,
      accepted,
      digest: hash(product),
    };
    attempts.push(rec);
    if (accepted) best = { ...rec, plan, product };
    if (!failures) break;
    for (const step of plan.steps)
      for (const id of step.alternatives)
        if (id !== step.id) pending.push({ ...choices, [step.out]: id });
  }
  const factory = best.failures
    ? null
    : seal(spec, best.plan, parent?.id || null);
  return {
    status: factory
      ? "passed"
      : attempts.length === budget
        ? "budget exhausted"
        : "unresolved",
    factory,
    spec,
    data,
    attempts,
    best: best.index,
    product: best.product,
  };
}
function spawn(f, data, patch = {}, budget = 24) {
  readFactory(f);
  keys(patch, ["name", "add", "limits", "bindings", "jobSource"]);
  if (patch.add) requireThat(Array.isArray(patch.add), "Expected add array");
  const spec = {
    ...f.spec,
    name: patch.name ?? f.spec.name,
    outputs: [...new Set([...f.spec.outputs, ...(patch.add || [])])],
    limits: { ...f.spec.limits, ...patch.limits },
    bindings: { ...f.spec.bindings, ...patch.bindings },
    jobSource: patch.jobSource ?? f.spec.jobSource,
  };
  const r = build(spec, data, { parent: f, budget });
  if (
    r.factory &&
    stable(r.spec) === stable(f.spec) &&
    stable(r.factory.plan) === stable(f.plan)
  )
    r.factory = f;
  return r;
}
function replay(r) {
  const f = readFactory(r.factory);
  requireThat(
    r.status === "passed" && stable(r.spec) === stable(f.spec),
    "Invalid run",
  );
  const v = execute(f.plan, f.spec, r.data),
    a = r.attempts[r.best];
  requireThat(
    !v.failures &&
      stable(v.product) === stable(r.product) &&
      stable(v.trace) === stable(a.trace) &&
      stable(v.checks) === stable(a.checks) &&
      a.digest === hash(v.product) &&
      a.accepted,
    "Replay mismatch",
  );
  return {
    status: "verified",
    factoryId: f.id,
    productHash: hash(v.product),
    checks: v.checks,
  };
}
function catalog() {
  return {
    revision,
    original: mini.registry,
    additional: ops
      .filter((o) => !mini.operator(o.id))
      .map(({ run, ...o }) => o),
    outputs: names,
    inputs: slots,
  };
}
export {
  normalize,
  graph,
  execute,
  build,
  spawn,
  replay,
  catalog,
  hash,
  revision,
};
