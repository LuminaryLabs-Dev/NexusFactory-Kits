import { createSeededRandom } from "./foundation/random.js";
export function staging({ seed, beats, zone, choices }) {
  if (
    typeof seed !== "string" ||
    !seed ||
    !Array.isArray(beats) ||
    !Array.isArray(choices)
  )
    throw TypeError("Incomplete scene");
  const seen = new Set();
  return beats.flatMap((b, index) => {
    if (b.zone !== zone || !b.point || seen.has(b.site)) return [];
    seen.add(b.site);
    const r = createSeededRandom(seed + "/cast/" + b.actor);
    return [
      {
        site: b.site,
        actor: b.actor,
        prop: b.prop,
        point: b.point.slice(),
        answer: choices[index] ?? null,
        appearance: {
          coat: [0x426588, 0x944a37, 0x465547, 0x244458, 0x843b4e][
            Math.floor(r() * 5)
          ],
          skin: [0x844f39, 0xa6674e, 0xda9d76, 0xb97856][Math.floor(r() * 4)],
          height: 0.94 + r() * 0.13,
          phase: r() * Math.PI * 2,
        },
      },
    ];
  });
}
export const stagingKit = {
  id: "stageEncounter",
  version: "1",
  inputs: { seed: "string", beats: "array", zone: "string", choices: "array" },
  outputs: { cast: "array" },
  execute: (input) => ({ cast: staging(input) }),
};
