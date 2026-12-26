import { createHash } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";
import { extensions } from "../src/portable/extensions.js";
import { helpers, families } from "../src/portable/inventory.js";
const root = new URL("../src/portable/", import.meta.url);
const hash = createHash("sha256");
for (const name of [
  "adapter",
  "components",
  "geometry",
  "../domain",
  "../contracts",
  "../foundation/geometry",
  "../foundation/sculpt-kit",
  "../foundation/glb",
  "../foundation/random",
  "../foundation/hash",
]) {
  hash
    .update(name)
    .update(
      (await readFile(new URL(name + ".js", root), "utf8")).replaceAll(
        "\r\n",
        "\n",
      ),
    );
}
await writeFile(
  new URL("sources.js", root),
  "export const sourceDigest = 'sha256:" + hash.digest("hex") + "'\n",
);
let exports = "import {library} from './library.js'\n";
for (const [prefix, rows] of [
  ["part-", helpers],
  ...families.map((x) => ["everyday-", x[3]]),
]) {
  for (const row of rows.trim().split("\n")) {
    const id = prefix + row.split(" ")[0].toLowerCase();
    if (!/^[a-z][a-z0-9-]+$/.test(id)) throw Error("Bad ID " + id);
    exports +=
      "export const " +
      id.replaceAll("-", "_") +
      " = library.get('" +
      id +
      "')\n";
  }
}
for (const { id } of extensions) {
  if (!/^everyday-[a-z][a-z0-9-]+$/.test(id))
    throw Error("Invalid extension " + id);
  exports +=
    "export const " +
    id.replaceAll("-", "_") +
    " = library.get('" +
    id +
    "')\n";
}
await writeFile(new URL("entries.js", root), exports);
