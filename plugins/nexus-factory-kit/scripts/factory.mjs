// Run the commands from the selected checkout to keep policy and generation aligned.
import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
const project = JSON.parse(await readFile(resolve("package.json"), "utf8"));
if (
  project.name !== "@luminarylabs/nexusfactory-kits" ||
  project.scripts?.portable !== "node scripts/portable.mjs"
)
  throw Error(
    "Run this action at the root of a trusted NexusFactory-Kits checkout.",
  );
if (process.argv[2] === "remix") {
  process.argv.splice(2, 1);
  await import(pathToFileURL(resolve("scripts/remix.mjs")).href);
} else await import(pathToFileURL(resolve("scripts/portable.mjs")).href);
