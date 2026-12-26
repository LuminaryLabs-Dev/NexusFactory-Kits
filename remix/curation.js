// Maintainers append an attribution only after ordinary catalog review and adoption.
// Source files and personal backups cannot make a curation decision.
export const attributions = Object.freeze([]);
export function publication(doc, catalog) {
  const record = attributions.find(
    (r) =>
      r.id === doc.id &&
      r.revision === doc.revision &&
      r.version === doc.version,
  );
  if (!record) return null;
  const m = catalog.find((m) => m.id === record.adopted);
  const p = m?.producer ?? m;
  return p?.lifecycle?.stage === "curated" &&
    p.lifecycle.evidence &&
    p.lifecycle.evidence === record.evidence &&
    p.version === record.adoptedVersion
    ? m
    : null;
}
