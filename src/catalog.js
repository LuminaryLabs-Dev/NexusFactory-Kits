import { domains, nativeKits } from "./native.js";
import { portableManifests } from "./portable/library.js";
import { registration } from "./unified/contract.js";
import { workflows, experiences } from "./unified/definitions.js";
export { domains, experiences };
export const kits = Object.freeze([
  ...nativeKits.map((m) => Object.freeze({ ...m, producer: registration(m) })),
  ...portableManifests,
]);
export const recipes = Object.freeze(workflows.map(registration));
