import { mkdir, writeFile, readFile } from "node:fs/promises";
import { documents, library } from "../src/portable/index.js";
import { strict as assert } from "node:assert";
const create = process.argv.includes("--write");
let count = 0;
for (const [id, doc] of documents) {
  const { manifest: m } = library.get(id);
  if (m.lifecycle.stage !== "curated") continue;
  const directory = new URL(
    "../factories/" + id + "/" + doc.version + "/",
    import.meta.url,
  );
  const destination = new URL("factory.nexus", directory);
  const source = JSON.stringify(doc, null, 2) + "\n";
  if (create) {
    await mkdir(directory, { recursive: true });
    try {
      await writeFile(destination, source, { flag: "wx" });
    } catch (e) {
      if (e.code !== "EEXIST") throw e;
    }
  }
  const existing = await readFile(destination, "utf8");
  assert.ok(
    existing === source,
    "Published document changed for " +
      id +
      "@" +
      doc.version +
      ". Use a new version.",
  );
  count++;
}
console.log(count, "curated factory snapshots verified");
