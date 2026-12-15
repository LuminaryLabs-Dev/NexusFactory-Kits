// Typed Factory supplies. No renderer, game campaign text or global RNG.
const roles = {
  grazer: [
    ["alarm", "flee"],
    ["storm", "shelter"],
    ["hungry", "forage"],
    ["alone", "regroup"],
    ["always", "graze"],
  ],
  warden: [
    ["permit", "allow"],
    ["wounded", "withdraw"],
    ["intrusion", "guard"],
    ["near", "warn"],
    ["always", "patrol"],
  ],
  hunter: [
    ["wounded", "withdraw"],
    ["storm", "shelter"],
    ["intrusion", "pursue"],
    ["near", "warn"],
    ["hungry", "track"],
    ["always", "patrol"],
  ],
  keeper: [
    ["alarm", "shelter"],
    ["near", "greet"],
    ["always", "patrol"],
  ],
};
export function decision(role, sense, previous = {}) {
  if (
    !Object.hasOwn(roles, role) ||
    !Number.isFinite(sense.range) ||
    sense.range < 0
  )
    throw Error("Invalid observation");
  const near = sense.range < (previous.near ? 14 : 10);
  const alarm = Boolean(
    sense.danger || (near && !sense.permit && role === "grazer"),
  );
  const warnings =
    near && !sense.permit ? Math.min(12, (previous.warnings || 0) + 1) : 0;
  const facts = {
    ...sense,
    near,
    alarm,
    always: true,
    intrusion: warnings >= 4 && sense.range < 7,
  };
  const [condition, action] = roles[role].find(([key]) => facts[key]);
  return {
    condition,
    action,
    near,
    warnings,
    visits: (previous.visits || 0) + Number(near && !previous.near),
  };
}
export function region(world) {
  if (!world.key || !Number.isSafeInteger(world.id))
    throw Error("Missing world identity");
  let hash = 2166136261;
  for (const c of world.key)
    hash = Math.imul(hash ^ c.charCodeAt(0), 16777619) >>> 0;
  const wet = Boolean(world.suitability);
  const distance = 122 + (hash % 44);
  const stops = [
    [0, -21],
    [0, -40],
    [-16, -57],
    [-34, -distance],
    [-45, -distance - 24],
    [-61, -distance - 53],
    [0, -21],
  ];
  return {
    key: world.key + "/field/1",
    wet,
    stops,
    faction: ["Survey Union", "Windward Collective", "Evening Archive"][
      hash % 3
    ],
    inhabitants: wet
      ? ["keeper", "hunter", "warden", "grazer"]
      : ["keeper", "warden"],
    anomaly: hash % 3,
    nextReality: (world.reality + 1) % 3,
  };
}
export const regionKit = {
  id: "frontierRegion",
  version: "1",
  inputs: { world: "object" },
  outputs: { region: "object" },
  execute: ({ world }) => ({ region: region(world) }),
};
export const behaviorKit = {
  id: "frontierSense",
  version: "1",
  inputs: { role: "string", sense: "object", state: "object" },
  outputs: { state: "object" },
  execute: ({ role, sense, state }) => ({
    state: decision(role, sense, state),
  }),
};
export const behaviorProducer = {
  kind: "producer",
  id: "frontierAgent",
  version: "1",
  inputs: behaviorKit.inputs,
  outputs: behaviorKit.outputs,
  steps: [
    {
      id: "think",
      use: behaviorKit.id,
      version: "1",
      bind: { role: "input.role", sense: "input.sense", state: "input.state" },
    },
  ],
  publish: { state: "think.state" },
};

// Pass the terrain predicate from the host so a published destination can be landed on.
export function districts(world, suitable, count = 9) {
  if (
    typeof suitable !== "function" ||
    !Number.isInteger(count) ||
    count < 1 ||
    count > 24
  )
    throw Error("Invalid district budget");
  const out = [];
  let seed = 2166136261;
  for (const c of world.key)
    seed = Math.imul(seed ^ c.charCodeAt(0), 16777619) >>> 0;
  const roll = () =>
    (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296;
  const nouns = [
    "Reach",
    "Watch",
    "Basin",
    "Station",
    "Refuge",
    "Crossing",
    "Hollow",
    "Observatory",
    "Crest",
  ];
  const places = [
    "Copper",
    "Ivory",
    "Indigo",
    "Ember",
    "Mist",
    "Aurora",
    "Quiet",
    "Salt",
    "Star",
  ];
  const shift = Math.floor(roll() * places.length);
  const jobs = world.suitability
    ? [
        "Survey nursery",
        "Restore aquifer",
        "Release pollinators",
        "Reconnect relay",
      ]
    : ["Map fault", "Recover archive", "Align collector", "Reconnect relay"];
  for (let n = 0; n < count * 100 && out.length < count; n++) {
    const y = roll() * 1.96 - 0.98,
      t = roll() * 2 * Math.PI,
      r = Math.sqrt(1 - y * y);
    const normal = [r * Math.sin(t), y, r * Math.cos(t)];
    if (
      out.some(
        (p) => p.normal.reduce((v, k, i) => v + k * normal[i], 0) > 0.92,
      ) ||
      !suitable(normal)
    )
      continue;
    const i = out.length,
      job = (i + shift) % jobs.length;
    out.push({
      normal,
      name: places[(shift + i) % 9] + " " + nouns[i % 9],
      key: world.key + "/outpost/" + i,
      job: jobs[job],
      reward: 150 + job * 50,
      stock: 2 + Math.floor(roll() * 5),
      style: job,
    });
  }
  return out;
}
