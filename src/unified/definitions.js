// Data-only inventory. Each editor is a consumer, never an extra registration.
import { helpers } from "../portable/inventory.js";
import { catalog } from "../composition/forge.js";
const rows = [];
function define(
  id,
  displayName,
  family,
  editor,
  provider,
  example = {},
  dependencies = [],
  runtime = "universal",
) {
  rows.push({
    id,
    version: "1.0.0",
    displayName,
    family,
    editor,
    provider,
    example,
    dependencies,
    runtime,
  });
}
export const experiences = {
  kestrel: { title: "Kestrel", path: "src/kestrel.html", family: "Technology" },
  xr: { title: "XR Lab", path: "src/xr/lab.html", family: "Interactive" },
  sequences: {
    title: "Nexus Sequences",
    path: "src/sequence.html",
    family: "Sequences",
  },
  environments: {
    title: "Environments",
    path: "environments/",
    family: "Worlds",
  },
  atlas: { title: "Living Atlas", path: "src/atlas.html", family: "Worlds" },
  solar: { title: "Orrery", path: "src/solar.html", family: "Worlds" },
  production: {
    title: "Production",
    path: "src/production.html",
    family: "Production",
  },
  lab: {
    title: "Factory Lab",
    path: "src/workspace.html",
    family: "Assemblies",
  },
};
export const kestrelPrefix = "factory-object-vehicle-kestrel-";
export const encounter = {
  kind: "producer",
  id: "branching-encounter",
  version: "1.0.0",
  inputs: { state: "object", choice: "integer", context: "object" },
  outputs: { state: "object" },
  data: {
    beats: [
      {
        title: "The crossing",
        site: "quay",
        zone: "shore",
        actor: "Pilot",
        line: "Which route shall we take?",
        options: [
          { label: "Follow the river", result: "river" },
          { label: "Cross the bay", result: "bay" },
        ],
      },
    ],
  },
  steps: [
    {
      id: "choose",
      use: "resolveChoice",
      version: "1",
      bind: {
        state: "input.state",
        choice: "input.choice",
        context: "input.context",
      },
    },
    {
      id: "remember",
      use: "rememberChoice",
      version: "1",
      bind: { state: "input.state", event: "choose.event" },
    },
  ],
  publish: { state: "remember.state" },
};
define(
  "encounter-sequence",
  "Branching encounter",
  "Sequences",
  "sequences",
  "encounter",
  { choices: [0], beats: encounter.data.beats },
);
define(
  "encounter-stage",
  "Encounter staging",
  "Sequences",
  "sequences",
  "staging",
  {
    zone: "shore",
    beats: [{ ...encounter.data.beats[0], point: [10, 20], prop: "bench" }],
    choices: [],
  },
);
define("xr-fixture", "Interactive fixture", "Interactive", "xr", "fixture", {
  id: "lever",
  value: 0.25,
});
define("solar-system", "Solar system", "Worlds", "solar", "solar", {
  days: 30,
});
define("planet-terrain", "Planet terrain", "Worlds", "solar", "terrain", {
  width: 64,
  height: 32,
});
define("atlas", "Planet and climate", "Worlds", "atlas", "world", {
  id: 9,
  years: 3,
});
define(
  "atlas-design",
  "Atlas organism or structure",
  "Nature",
  "atlas",
  "form",
  { design: 0, age: 1 },
);
define(
  "atlas-patch",
  "Biome patch",
  "Worlds",
  "atlas",
  "patch",
  { id: 9, x: 0, z: 0 },
  ["atlas"],
);
define("forest", "Forest growth", "Nature", "atlas", "forest", {
  count: 3,
  steps: 12,
});
define("frontier-agent", "Actor behavior", "Interactive", "atlas", "behavior", {
  role: "grazer",
  sense: { range: 4 },
  memory: {},
});
define("frontier-region", "Frontier settlements", "Worlds", "atlas", "region", {
  id: 27,
});
define(
  "expedition",
  "Expedition and climate",
  "Worlds",
  "atlas",
  "expedition",
  { id: 27, reality: 0, years: 5 },
);
define("stellar-survey", "Stellar survey", "Worlds", "solar", "survey", {
  id: 27,
  cell: 3,
});
define(
  "coastal-settlement",
  "Coastal settlement",
  "Assemblies",
  "lab",
  "recipe",
  { years: 100, offsets: {} },
);
const loop = [
  [0, 0, 0],
  [1, 0, 0],
  [1, 0, 1],
  [0, 0, 1],
];
define("rim-fit", "Fit two rims", "Foundations", "lab", "recipe", {
  input: { rim: loop, target: loop, tolerance: 0.001 },
});
define("plane-contact", "Support contact", "Foundations", "lab", "recipe", {
  input: { point: [0, 1, 0], origin: [0, 0, 0], normal: [0, 1, 0] },
});
define(
  "linked-calculations",
  "Linked calculations",
  "Foundations",
  "lab",
  "pipeline",
  { values: [4, 6, 3, 18, 21] },
);
define(
  "repair-settlement",
  "Repair settlement",
  "Assemblies",
  "lab",
  "repair",
  { years: 50, offsets: { "house-1": 0.35 } },
  ["coastal-settlement"],
);
define(
  "batch-production",
  "Batch production",
  "Production",
  "production",
  "batch",
  { kitId: "everyday-dining-chair", count: 2, params: {}, format: "glb" },
);
define(
  "environment-layout",
  "Environment rendering recipe",
  "Worlds",
  "environments",
  "environment",
  { id: "mills", spread: 1, relief: 1 },
  "mills dune fjord frost orbit reef shrine spores transit vault"
    .split(" ")
    .map((id) => "factory-environment-" + id),
);
define(
  "component-assembly",
  "Component assembly",
  "Components",
  "lab",
  "assemble",
  {
    forms: ["panel@90,5,42,0,43,0,2", "legs"],
    profile: 2,
    width: 90,
    height: 48,
    depth: 42,
  },
);
const values = {
  points: [
    [0, 0],
    [4, 0],
    [0, 3],
    [4, 3],
  ],
  values: [2, 3, 4, 7],
  k: 2,
  lanes: 2,
  threshold: 1,
  window: 2,
};
const math = catalog();
for (const op of [...math.original, ...math.additional])
  define(op.id, op.id.replaceAll("-", " "), "Operators", "lab", "operator", {
    data: values,
  });
export const partNames = Object.fromEntries(
  helpers
    .trim()
    .split("\n")
    .map((row) => {
      const [name, , , , op] = row.split(" ");
      return [op.split(":")[0], "part-" + name.toLowerCase()];
    }),
);
export const commonForms = [
  "machine",
  "shaft",
  "tool",
  "lid",
  "cylinder",
  "top",
  "column",
  "ringfoot",
  "pot",
  "wand",
  "board",
  "chest",
  "sidehandles",
  "dish",
];
for (const name of commonForms) {
  const id = "part-" + name;
  partNames[name] = id;
  define(
    id,
    name
      .replace("ringfoot", "ring foot")
      .replace("sidehandles", "side handles") + " component",
    "Components",
    "lab",
    "part",
    { profile: 2, placement: [] },
  );
}
export const cube = {
  positions: [
    -1, -1, -1, 1, -1, -1, 1, 1, -1, -1, 1, -1, -1, -1, 1, 1, -1, 1, 1, 1, 1,
    -1, 1, 1,
  ],
  indices: [
    0, 2, 1, 0, 3, 2, 4, 5, 6, 4, 6, 7, 0, 1, 5, 0, 5, 4, 1, 2, 6, 1, 6, 5, 2,
    3, 7, 2, 7, 6, 3, 0, 4, 3, 4, 7,
  ],
};
define("mesh-sdf", "Mesh distance field", "Foundations", "lab", "sdf", {
  mesh: cube,
  resolution: 16,
});
define(
  "amethyst-profile-factory",
  "Amethyst specimen",
  "Nature",
  "lab",
  "amethyst",
  { profile: "raw-compact-cluster" },
);
define("coral-3d", "Branching coral", "Nature", "lab", "coral", { preset: 0 });
define(
  "triceratops-mesh-editor",
  "Triceratops mesh",
  "Creatures",
  "lab",
  "dinosaur",
  {},
  [],
  "node",
);
for (const [kind, label, params] of [
  ["relic", "Relic", { style: "prism" }],
  ["longship", "Longship", {}],
  ["giant", "Frost giant", {}],
  ["serpent", "Sea serpent", { pose: 0.95 }],
  ["waves", "Coastal water", {}],
  ["character", "Foundry character", { age: 20 }],
])
  define("relics-" + kind, label, "Assemblies", "lab", kind, params);
export const workflows = rows;
export function nativeInfo(m) {
  const id = m.id;
  if (id.startsWith(kestrelPrefix)) return ["Technology", "kestrel"];
  if (id.startsWith("factory-environment-")) return ["Worlds", "environments"];
  if (id.includes("terrain")) return ["Worlds", "lab"];
  if (id.includes("creature")) return ["Creatures", "lab"];
  if (id.includes("foliage")) return ["Nature", "production"];
  if (id.includes("vfx")) return ["Effects", "production"];
  if (
    id.includes("texture") ||
    id.includes("aquatic") ||
    id.includes("material")
  )
    return ["Media", "lab"];
  return ["Assemblies", "lab"];
}
