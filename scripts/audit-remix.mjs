import { kits, recipes } from "../src/catalog.js";
import {
  duplicate,
  validate,
  indexLibrary,
  verify,
  inspect,
} from "../remix/index.js";
import { NodeIO } from "@gltf-transform/core";
const all = [...kits, ...recipes],
  index = indexLibrary(all),
  io = new NodeIO();
const report = {
  registered: all.length,
  verified: 0,
  methods: {},
  exports: {},
  errors: [],
};
for (const m of all) {
  try {
    const doc = verify(JSON.parse(JSON.stringify(duplicate(m.id))));
    const info = inspect(doc);
    if (
      !info.description ||
      !info.steps.length ||
      !index.find(m.id).some((x) => x.id === m.id)
    )
      throw Error("Missing discovery data");
    if (
      index.entries.get(m.id).dependencies.some((id) => !index.entries.has(id))
    )
      throw Error("Missing dependency");
    const { proof, run } = await validate(doc);
    if (proof.format === "glb") {
      const file = await run.export("glb");
      const scene = (await io.readBinary(file.bytes)).getRoot();
      if (
        !scene.listMeshes().length ||
        (doc.design &&
          !scene.listNodes().some((n) => n.getExtras().asset_id === doc.id))
      )
        throw Error("Could not reopen " + m.id);
    }
    report.exports[proof.format] = (report.exports[proof.format] ?? 0) + 1;
    report.methods[info.kind] = (report.methods[info.kind] ?? 0) + 1;
    if (++report.verified % 100 === 0) console.log(report.verified);
  } catch (e) {
    report.errors.push([m.id, e.message]);
    if (report.errors.length <= 10) console.error(m.id, e.stack);
  }
}
console.log(JSON.stringify(report).slice(0, 1400));
if (report.verified !== report.registered || report.errors.length)
  process.exitCode = 1;
