import { createSeededRandom } from "./foundation/random.js";
export function system(seed, index) {
  if (
    typeof seed !== "string" ||
    !seed ||
    !Number.isInteger(index) ||
    index < 0 ||
    index >= 100000
  )
    throw Error("Invalid star");
  const key = seed + "/S" + index,
    r = createSeededRandom(key + "/bodies/1");
  const planets = Array.from({ length: 2 + Math.floor(7 * r()) }, (_, i) => {
    const id = key + "/P" + (i + 1),
      orra = index === 2713 && i === 0;
    const radius = orra ? 9.7 : 0.27 + r() * 7,
      au = (0.24 + r() * 0.08) * 1.85 ** i;
    const moons = Array.from(
      { length: orra ? 3 : Math.floor(r() * 4) },
      (_, j) => ({
        id: id + "/M" + (j + 1),
        name: orra && !j ? "Lark" : "M" + (j + 1),
        radius: 0.05 + r() * 0.54,
        orbit: (j + 2) * radius * 3,
        phase: r() * Math.PI * 2,
      }),
    );
    return {
      id,
      au,
      radius,
      name: orra ? "Orra" : "P" + (i + 1),
      rings: orra || (radius > 4 && r() > 0.52),
      moons,
    };
  });
  return { key, planets };
}
const leads = [
  [
    "Lost return",
    "Measure the beacon drift",
    "Triangulate its carrier",
    "Publish a safer approach",
    "The new bearing is broadcasting.",
  ],
  [
    "An ice shadow",
    "Read the thermal edge",
    "Chart the seam",
    "Leave a reflector",
    "A new reflection marks the seam.",
  ],
  [
    "An old impact",
    "Collect impact glass",
    "Compare the ejecta",
    "Mark the crater",
    "A survey marker catches the light.",
  ],
  [
    "A silent throat",
    "Listen for a mimic",
    "Identify the roost",
    "Protect the nest",
    "Two calls answer across the canopy.",
  ],
  [
    "A disappearing path",
    "Check the tracks",
    "Locate the herd",
    "Reroute the trail",
    "New tracks skirt the nesting grounds.",
  ],
  [
    "High water",
    "Read the tide line",
    "Locate the obstruction",
    "Clear the channel",
    "The current carries the silt away.",
  ],
];
export function investigation(world, cell) {
  if (!world.key || !Number.isSafeInteger(cell)) throw Error("Region required");
  const id = world.key + "/survey/" + cell;
  const rng = createSeededRandom(id);
  const variant = world.suitability
    ? 3 + Math.floor(rng() * 3)
    : world.temperature < 250
      ? 1
      : rng() > 0.5
        ? 0
        : 2;
  const [name, ...stages] = leads[variant];
  return {
    id,
    name,
    stages,
    offset: 18 + Math.floor(40 * rng()),
    bearing: rng() * 6.28,
  };
}
export const surveyKit = {
  id: "localLead",
  version: "1",
  inputs: { world: "object", cell: "integer" },
  outputs: { lead: "object" },
  execute: ({ world, cell }) => ({ lead: investigation(world, cell) }),
};
