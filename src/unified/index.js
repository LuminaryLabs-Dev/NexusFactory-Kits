export { registration, history, documentFor, guard } from "./contract.js";
export { workflows, experiences } from "./definitions.js";
export { lookup, runWorkflow, assembleParts } from "./workflow.js";
export { produceArtifact, connect } from "./bridge.js";

import { sha256 } from "../foundation/hash.js";
import { recordFor } from "../portable/records.js";
import { lookup as workflow, runWorkflow as run } from "./workflow.js";
import { kits, recipes } from "../catalog.js";
import {
  history as getHistory,
  documentFor as makeDocument,
  guard as check,
} from "./contract.js";
import { produceArtifact as render } from "./bridge.js";
import { documents, library, expand } from "../portable/library.js";
export const catalog = [...kits.map((m) => m.producer ?? m), ...recipes];
export function source(id) {
  const m = workflow(id) ?? kits.find((k) => k.id === id);
  if (!m) throw Error("Unknown producer " + id);
  return m;
}
export function getDocument(id) {
  return structuredClone(documents.get(id) ?? makeDocument(source(id)));
}
export function getHistoryFor(id) {
  const m = source(id);
  if (documents.has(id)) {
    const mod = library.get(id);
    const record = recordFor(mod.manifest);
    return record ? expand(mod.manifest, record) : { ...m.lifecycle, history: [] };
  }
  return getHistory(m);
}
export async function executeDocument(document, request = {}, options = {}) {
  const m = source(document.id);
  if (workflow(m.id))
    return run(m, request, { doc: document, parent: options.parent });
  if (m.producer) {
    check(m, request);
    const mod = await import(
      new URL("../../" + m.source.module, import.meta.url)
    );
    return render(
      m,
      mod[m.source.exportName] ?? mod.default,
      request,
      document,
      options.parent,
    );
  }
  const { openPortable } = await import("../portable/adapter.js");
  const k = library.get(document.id);
  if (
    JSON.stringify(document) !== JSON.stringify(documents.get(document.id)) &&
    sha256(document) !== sha256(documents.get(document.id))
  )
    throw Error("Inactive or altered version " + document.id);
  if (
    request.kitVersion !== undefined &&
    request.kitVersion !== document.version
  )
    throw Error("Incompatible kit version");
  await openPortable(document, k.services.dependencies());
  const artifact = await k.services.generate(request);
  return { artifact, receipt: artifact.metadata.receipt };
}
