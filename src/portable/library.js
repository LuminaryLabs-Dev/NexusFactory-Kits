import { brief, compileDocument, portableKit } from "./adapter.js";
import { helpers, families } from "./inventory.js";
import { checkGraph, promote, stages } from "./lifecycle.js";
import { extensions, revisions } from "./extensions.js";
import { recordFor } from "./records.js";

export const documents = new Map();
export const library = new Map();
const parts = new Map();
function register(original) {
  const design = Object.hasOwn(revisions, original.id)
    ? revisions[original.id]
    : original;
  if (
    design.id !== original.id ||
    design.family !== original.family ||
    design.collection !== original.collection ||
    design.helper !== original.helper
  )
    throw Error("Revision changed identity " + original.id);
  if (documents.has(design.id)) throw Error("Duplicate ID " + design.id);
  const children = design.helper
    ? []
    : [...new Set(design.forms.map((op) => parts.get(op)).filter(Boolean))];
  const document = compileDocument(design, children);
  documents.set(design.id, document);
  if (design.helper) parts.set(design.forms[0], document);
  const kit = portableKit(document, children);
  const review = recordFor(kit.manifest);
  library.set(
    design.id,
    review
      ? portableKit(document, children, expand(kit.manifest, review))
      : kit,
  );
}
export function expand(manifest, record) {
  const { evidence, stage } = record;
  let history = null;
  if (!stages.includes(stage)) throw Error("Invalid stage " + stage);
  for (const next of stages.slice(0, stages.indexOf(stage) + 1)) {
    history = promote(manifest, history, next, evidence);
  }
  return history;
}
for (const row of helpers.trim().split("\n")) register(brief(row));
for (const [collection, family, quota, rows] of families) {
  const list = rows.trim().split("\n");
  if (list.length !== quota)
    throw Error("Wrong number of designs for " + family);
  for (const row of list) register(brief(row, family, collection));
}
for (const design of extensions) register(design);
export const portableManifests = [...library.values()].map((k) => k.manifest);
checkGraph(portableManifests);
