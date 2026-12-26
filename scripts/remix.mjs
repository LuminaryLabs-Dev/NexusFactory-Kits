import { readFile, writeFile } from "node:fs/promises";
import { kits, recipes } from "../src/catalog.js";
import {
  indexLibrary,
  parseJSON,
  duplicate,
  verify,
  inspect,
  edit,
  seatSupport,
  forkPart,
  replacePart,
  validate,
  execute,
  review,
  checkReview,
} from "../remix/index.js";
const [command, arg, to, extra] = process.argv.slice(2);
const print = (x) => console.log(JSON.stringify(x, null, 2));
const load = async (path) => parseJSON(await readFile(path, "utf8"));
const save = async (path, doc) =>
  writeFile(path, JSON.stringify(doc, null, 2) + "\n", { flag: "wx" });
const index = indexLibrary([...kits, ...recipes]);
if (command === "find")
  print(
    index
      .find(arg)
      .slice(0, 20)
      .map((m) => ({
        id: m.id,
        name: m.displayName,
        version: m.version,
        editing: index.entries.get(m.id).kind,
      })),
  );
else if (command === "inspect")
  print({
    ...inspect(arg),
    consumers: index.consumers(arg),
    related: index.related(arg),
  });
else if (command === "duplicate")
  await save(to, duplicate(index.entries.has(arg) ? arg : await load(arg)));
else if (command === "check-review")
  print((await checkReview(await load(arg))).revision);
else {
  if (
    ![
      "edit",
      "support",
      "fork-part",
      "replace-part",
      "validate",
      "export",
      "review",
    ].includes(command)
  )
    throw Error(
      "Use find, inspect, duplicate, edit, support, fork-part, replace-part, validate, export, review or check-review",
    );
  const doc = verify(await load(arg));
  if (command === "edit") await save(to, edit(doc, parseJSON(extra)));
  if (command === "support") await save(to, seatSupport(doc, extra));
  if (command === "fork-part") await save(to, forkPart(doc, Number(extra)));
  if (command === "replace-part") {
    const [index, token] = parseJSON(extra);
    await save(to, replacePart(doc, index, token));
  }
  if (command === "validate") print((await validate(doc)).proof);
  if (command === "export") {
    const output = await (await execute(doc)).export(extra);
    await writeFile(to, output.bytes ?? output.text, { flag: "wx" });
  }
  if (command === "review") await save(to, await review(doc, extra));
}
