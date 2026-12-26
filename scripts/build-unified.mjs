import { createHash } from "node:crypto";
import { readFile, writeFile, mkdir, readdir } from "node:fs/promises";
import { resolve, relative, dirname } from "node:path";
import {
  workflows,
  partNames,
  commonForms,
} from "../src/unified/definitions.js";
import { nativeKits } from "../src/native.js";
import { families } from "../src/portable/inventory.js";
const hash = (text) => createHash("sha256").update(text).digest("hex");
const all = new Map();
async function walk(dir) {
  for (const x of await readdir(dir, { withFileTypes: true })) {
    if (
      [
        "node_modules",
        "vendor",
        "evidence",
        "tests",
        "reviewed",
        "exports",
      ].includes(x.name)
    )
      continue;
    const path = dir + "/" + x.name;
    if (x.isDirectory()) await walk(path);
    else if (
      /\.(?:m?js|py|json)$/.test(x.name) &&
      !/^src\/portable\/(?:extensions|entries|proofs|decisions)\.js$/.test(
        path,
      ) &&
      !/^src\/unified\/(?:pins|evidence|decisions)\.js$/.test(path)
    )
      all.set(
        path,
        hash((await readFile(path, "utf8")).replaceAll("\r\n", "\n")),
      );
  }
}
for (const path of ["src", "ports", "tools", "environments"]) await walk(path);
const sources = Array.from(all).sort(([a], [b]) =>
  a < b ? -1 : a > b ? 1 : 0,
);
const lock = hash(JSON.stringify(sources));
const pins = Object.fromEntries(
  [...nativeKits, ...workflows].map((m) => [
    m.id,
    "sha256:" + hash(lock + "@" + m.id),
  ]),
);
await writeFile(
  "src/unified/pins.js",
  "// Generated from providers by scripts/build-unified.mjs\nexport const pins=" +
    JSON.stringify(pins, null, 1) +
    "\n",
);
const patterns = {},
  mappings = {};
for (const [, family, , rows] of families)
  for (const row of rows.trim().split("\n")) {
    const [name, , , , ...forms] = row.split(" "),
      id = "everyday-" + name.toLowerCase();
    const providers = [];
    for (const token of forms) {
      const key = token.split(/[:@]/)[0],
        ref = partNames[key];
      const uses = (patterns[key] ??= {
        factory: ref ?? null,
        decision: ref
          ? commonForms.includes(key)
            ? "shared component"
            : "reuse with optional placement"
          : "use existing shape operation",
        users: [],
      }).users;
      if (!uses.includes(id)) uses.push(id);
      if (ref && !providers.includes(ref)) providers.push(ref);
    }
    mappings[id] = { family, providers };
  }
await mkdir("evidence/0.3.0", { recursive: true });
await writeFile(
  "evidence/0.3.0/reuse.json",
  JSON.stringify({ patterns, mappings }) + "\n",
);
await writeFile(
  "evidence/0.3.0/providers.json",
  JSON.stringify({ lock, sources }, null, 1) + "\n",
);
