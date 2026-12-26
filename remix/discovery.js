// Shared by Studio and the CLI. Discovery needs only the registry, never a provider import.
const terms = [
  ["chair", "stool", "seat", "seating", "sit"],
  ["sofa", "couch", "settee"],
  ["desk", "table", "worktop"],
  ["bike", "bicycle", "cycling"],
  ["lamp", "lighting", "light", "illumination"],
  ["shelf", "shelves", "shelving", "bookcase"],
  ["car", "vehicle", "transport"],
  ["plant", "tree", "foliage", "vegetation", "forest"],
  ["fish", "aquatic", "underwater", "marine"],
  ["space", "stars", "orbit", "planet", "solar", "orrery"],
  ["landscape", "world", "terrain", "environment"],
  ["encounter", "story", "sequence", "branching"],
  ["xr", "vr", "fixture", "interactive"],
  ["vfx", "effect", "particle", "magic"],
  ["robot", "machine", "mechanical"],
  ["kitchen", "cooking", "cookware"],
  ["hardware", "cockpit", "kestrel"],
  ["panel", "board", "plank"],
  ["legs", "support", "stand", "base"],
  ["texture", "pixel", "raster", "image", "png"],
  ["model", "mesh", "3d", "glb"],
  ["timber", "wooden", "oak", "wood", "walnut"],
];
const normalize = (s) =>
  String(s)
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
const unique = (a) => [...new Set(a.filter(Boolean))];
export const finishes = [
  "Warm wood",
  "Teal & brass",
  "Linen & sage",
  "Mahogany",
  "Slate",
];
export function profile(m) {
  const p = m.producer ?? m,
    data = m.metadata ?? {},
    structure = !!data.producer && !m.producer && !!m.parameterSchema;
  const family = data.family ?? p.family ?? m.editor?.category ?? "Other";
  const kind = structure ? "components" : m.provider ? "recipe" : "parameters";
  const output = m.editor?.preview ?? "json";
  const forms = structure ? m.editor.tags.slice(2) : [];
  const dependencies = p.dependencies ?? data.dependencies ?? [];
  const visual = !!m.editor?.preview;
  const fields = m.parameterSchema ?? [];
  const materials = structure
    ? finishes
    : fields
        .filter((x) =>
          /color|material|surface|finish|palette|wood|style/i.test(x.id),
        )
        .flatMap((x) => [x.id, ...(x.options ?? []).map((o) => o.value ?? o)]);
  const labels = unique([
    m.displayName,
    m.id,
    family,
    data.collection,
    m.domainPath,
    typeof p.editor === "string" ? p.editor : null,
    ...(m.editor?.tags ?? []),
    ...fields.flatMap((x) => [x.id, x.label]),
    ...dependencies,
    ...(m.provides ?? []),
    ...materials,
    kind,
    output,
  ]);
  const name = normalize(m.displayName ?? m.id);
  const base = normalize(labels.join(" "));
  const words = new Set(base.split(" "));
  const similar = terms.filter((g) => g.some((t) => words.has(t))).flat();
  return {
    id: m.id,
    name,
    family,
    output,
    visual,
    structure,
    kind,
    forms,
    materials,
    dependencies,
    node: p.runtime === "node",
    controls: fields.map((f) => f.id),
    description:
      (structure
        ? "Rebuild from " + forms.length + " editable steps"
        : m.provider
          ? "Run a " + family.toLowerCase() + " recipe"
          : fields.length
            ? "Customize " +
              fields
                .slice(0, 3)
                .map((x) => x.label ?? x.id)
                .join(", ")
            : "Generate by seed") +
      " · " +
      output,
    text: base,
    search: base + " " + unique(similar).join(" "),
  };
}
export function indexLibrary(list) {
  const entries = new Map(),
    users = new Map();
  for (const m of list) {
    if (entries.has(m.id)) throw Error("Duplicate identity " + m.id);
    const info = profile(m);
    entries.set(m.id, info);
    for (const id of info.dependencies) {
      if (!users.has(id)) users.set(id, []);
      users.get(id).push(m.id);
    }
  }
  const consumers = (id) => [...(users.get(id) ?? [])];
  function related(id, limit = 6) {
    const a = entries.get(id);
    if (!a) return [];
    const scores = [];
    for (const b of entries.values()) {
      if (a === b) continue;
      const score =
        (a.dependencies.includes(b.id) || b.dependencies.includes(a.id)
          ? 40
          : 0) +
        (a.family === b.family ? 10 : 0) +
        b.forms.filter((f) => a.forms.includes(f)).length * 3 +
        b.dependencies.filter((k) => a.dependencies.includes(k)).length * 4 +
        b.name
          .split(" ")
          .filter((t) => t.length > 2 && a.name.split(" ").includes(t)).length *
          6;
      if (score) scores.push([b.id, score]);
    }
    return scores
      .sort((a, b) => b[1] - a[1])
      .slice(0, limit)
      .map((x) => x[0]);
  }
  function find(query = "", subset = list, mode = "all") {
    const q = normalize(query),
      tokens = q.split(" ").filter(Boolean);
    const ranked = [];
    for (const m of subset) {
      const row = entries.get(m.id);
      if (
        !row ||
        (mode === "models" && !row.visual) ||
        (mode === "components" && !row.structure)
      )
        continue;
      let score = 0,
        hit = true;
      for (const t of tokens) {
        const term =
          t.length > 3 && t.endsWith("s") && !row.search.includes(t)
            ? t.slice(0, -1)
            : t;
        if (!row.search.includes(term)) {
          hit = false;
          break;
        }
        score += row.name.includes(term) ? 5 : row.text.includes(term) ? 2 : 1;
      }
      if (hit)
        ranked.push([
          m,
          score + (q && (row.name === q || normalize(row.id) === q) ? 100 : 0),
        ]);
    }
    return ranked.sort((a, b) => b[1] - a[1]).map((r) => r[0]);
  }
  return { entries, find, related, consumers };
}
