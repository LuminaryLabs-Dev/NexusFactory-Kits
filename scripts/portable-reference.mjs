import { readFile, writeFile } from "node:fs/promises";
import { strict as assert } from "node:assert";
import { library } from "../src/portable/index.js";
import { decisions } from "../src/portable/decisions.js";
import { families } from "../src/portable/inventory.js";
const groups = [["Foundation", "Shared", 20], ...families];
const subsets = groups.map(([, family]) =>
  Array.from(library.values())
    .map((k) => k.manifest)
    .filter(
      (m) =>
        m.metadata.family === family && m.metadata.collection !== "Extensions",
    ),
);
const summary = [
  "# Everyday objects and shared components",
  "",
  "The 0.2.0 registry ships 1,000 everyday object producers, 20 shared producers and 49 existing kits. Each object has three reviewed configurations. All the .nexus links below point to version 1.0.0.",
  "",
  "Open a sheet to compare silhouettes, then use the table under it to locate each producer. Each group of three shows the minimum, default and maximum profiles from left to right. Each row has up to four groups. The shared components include sets that a parent places together.",
  "",
  "Astra reviewed these Studio renders as static stylized props. See the [review scope and reproduction steps](../../docs/portable.md) before using them in a project.",
  "",
  "| Collection | Family | Count | Matched views |",
  "| --- | --- | ---: | --- |",
];
const detail = [];
for (const [i, [collection, family, count]] of groups.entries()) {
  const list = subsets[i],
    file = String(i).padStart(2, "0") + ".jpg";
  assert.equal(list.length, count);
  summary.push(
    "| " +
      [collection, family, count, "[Sheet " + i + "](" + file + ")"].join(
        " | ",
      ) +
      " |",
  );
  detail.push(
    "",
    "## " + family,
    "",
    "[Open the matched views](" + file + ")",
    "",
    "| Row | First | Second | Third | Fourth |",
    "| ---: | --- | --- | --- | --- |",
  );
  const links = list.map((m, j) => {
    assert.equal(decisions[m.id].position, j + 1);
    assert.ok(decisions[m.id].views.includes("/" + file + "#"));
    return (
      "[" +
      m.displayName +
      "](../../factories/" +
      m.id +
      "/" +
      "1.0.0" +
      "/factory.nexus)"
    );
  });
  for (let j = 0; j < links.length; j += 4)
    detail.push(
      "| " +
        (j / 4 + 1) +
        " | " +
        [0, 1, 2, 3].map((k) => links[j + k] ?? "").join(" | ") +
        " |",
    );
}
const order = [];
assert.equal(subsets.slice(1).flat().length, 1000);
for (let j = 0; order.length < 1000; j++)
  for (const set of subsets.slice(1)) if (set[j]) order.push(set[j].id);
const waves = [1, 25, 100, 250, 500, 750, 1000].map((target, i, marks) => {
  const roster = order.slice(0, target),
    accepted = roster.filter((id) => decisions[id].decision === "accept");
  const remaining = groups
    .slice(1)
    .map(
      ([, family, total], k) =>
        total - subsets[k + 1].filter((m) => accepted.includes(m.id)).length,
    );
  return {
    target,
    accepted: accepted.length,
    remainingByFamily: remaining,
    added: roster.slice(marks[i - 1] ?? 0),
  };
});
const record = {
  scope:
    "Final release reconciled in technical qualification order. Visual review took place by family.",
  version: "1.0.0",
  families: groups.slice(1).map((x) => x[1]),
  waves,
};
for (const [file, contents] of [
  [
    "README.md",
    summary
      .concat(
        [
          "",
          "The [wave ledger](waves.json) groups the final accepted IDs by their technical qualification order.",
        ],
        detail,
      )
      .join("\n") + "\n",
  ],
  ["waves.json", JSON.stringify(record, null, 2) + "\n"],
]) {
  const dest = new URL("../evidence/0.2.0/" + file, import.meta.url);
  if (process.argv.includes("--write")) await writeFile(dest, contents);
  else
    assert.ok(
      (await readFile(dest, "utf8")) === contents,
      "Stale release reference " + file,
    );
}
console.log(
  "Checked",
  order.length,
  "objects and",
  subsets.length,
  "review sheets",
);
