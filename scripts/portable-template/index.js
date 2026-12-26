import { readFile } from "node:fs/promises";
import {
  portableKit,
  openPortable,
  expand,
} from "@luminarylabs/nexusfactory-kits/portable";
const load = async (file) =>
  JSON.parse(await readFile(new URL(file, import.meta.url)));
const [doc, children, record, manifest, lock] = await Promise.all(
  [
    "factory.nexus",
    "dependencies.json",
    "lifecycle.json",
    "manifest.json",
    "lock.json",
  ].map(load),
);
if (JSON.stringify(doc.lock) !== JSON.stringify(lock))
  throw Error("Dependency lock mismatch");
await openPortable(doc, children);
const base = portableKit(doc, children);
if (base.manifest.contentFingerprint !== manifest.contentFingerprint)
  throw Error("Manifest mismatch");
export const kit = record
  ? portableKit(doc, children, expand(base.manifest, record))
  : base;
