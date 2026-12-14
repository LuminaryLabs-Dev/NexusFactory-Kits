import { generateTreeGrowth } from "./domains/factory/object/foliage/tree/growth/index.js";
import { fitTreeBezier } from "./domains/factory/object/foliage/tree/curve/bezier/index.js";
import { generateTreeWood } from "./domains/factory/object/foliage/tree/wood/index.js";
import { generateTreeCrown } from "./domains/factory/object/foliage/tree/crown/index.js";
import * as tree from "./domains/factory/object/foliage/kits/tree-kit/index.js";
import * as dust from "./apps/footstep-impact/index.js";
import { parameterSchema } from "./domains/factory/object/foliage/kits/tree-kit/config.js";
export { parameterSchema };
const version = tree.manifest.version;
const defaults = tree.createState({ seed: 42, params: { maturity: 0.72 } });
const inputTypes = {
  seed: "string",
  ...Object.fromEntries(parameterSchema.map((p) => [p.id, "number"])),
};
const { foliageDensity, ...structural } = inputTypes;
function op(id, inputs, fn, m = tree.manifest) {
  return {
    id,
    version: m.version,
    fingerprint: m.contentFingerprint,
    pure: true,
    inputs,
    outputs: { value: "object" },
    execute: (args) => ({ value: fn(args) }),
  };
}
function step(id, bind, use = id, v = version) {
  return { id, use, version: v, bind };
}
const fields = (schema) =>
  Object.fromEntries(Object.keys(schema).map((k) => [k, "input." + k]));
function checked(artifact, kit) {
  if (!kit.validate(artifact).valid) throw Error("Invalid " + kit.manifest.id);
  return artifact;
}
const operations = [
  op("growth", structural, ({ seed, ...params }) =>
    generateTreeGrowth(tree.createState({ seed, params })),
  ),
  op("curves", { growth: "object" }, fitTreeBezier),
  op("wood", { bezier: "object" }, generateTreeWood),
  op(
    "foliage",
    { ...inputTypes, growth: "object", bezier: "object" },
    ({ growth, bezier, seed, ...params }) =>
      generateTreeCrown({
        ...tree.createState({ seed, params }),
        growth,
        bezier,
      }),
  ),
  op(
    "assemble",
    { ...inputTypes, growth: "object", wood: "object", foliage: "object" },
    ({ growth, wood, foliage, seed, ...params }) =>
      tree.portable(
        tree.composeArtifact({
          ...tree.createState({ seed, params }),
          outputs: { growth, wood, foliage },
        }),
      ),
  ),
  op("validate", { artifact: "object" }, ({ artifact }) =>
    checked(artifact, tree),
  ),
  op(
    "mask",
    { seed: "string", resolution: "string" },
    ({ seed, resolution }) =>
      checked(dust.generate({ seed, params: { resolution } }), dust),
    dust.manifest,
  ),
];
export const producers = [
  {
    kind: "producer",
    id: tree.manifest.id,
    version,
    inputs: inputTypes,
    defaults: { seed: defaults.seed, ...defaults.params },
    outputs: { artifact: "object" },
    steps: [
      step("growth", fields(structural)),
      step("curves", { growth: "growth.value" }),
      step("wood", { bezier: "curves.value" }),
      step("foliage", {
        ...fields(inputTypes),
        growth: "growth.value",
        bezier: "curves.value",
      }),
      step("assemble", {
        ...fields(inputTypes),
        growth: "growth.value",
        wood: "wood.value",
        foliage: "foliage.value",
      }),
      step("validate", { artifact: "assemble.value" }),
    ],
    publish: { artifact: "validate.value" },
  },
  {
    kind: "producer",
    id: dust.manifest.id,
    version: dust.manifest.version,
    inputs: { seed: "string", resolution: "string" },
    defaults: { seed: "42", resolution: "128" },
    outputs: { artifact: "object" },
    steps: [
      step(
        "mask",
        { seed: "input.seed", resolution: "input.resolution" },
        "mask",
        dust.manifest.version,
      ),
    ],
    publish: { artifact: "mask.value" },
  },
];
export const capabilities = [...operations, ...producers];
export const resolve = (id) => capabilities.find((op) => op.id === id);
export function requestFor(producer, { seed, ...params }) {
  return {
    kitId: producer.id,
    seed,
    params,
    ...(producer.id === tree.manifest.id
      ? { numericProfile: "tree-grid-9/1" }
      : {}),
  };
}
