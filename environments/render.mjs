import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { layout, scenes } from "../src/environments/index.js";

const stage = fileURLToPath(new URL("stage.py", import.meta.url));
export async function render(
  { id, seed, spread = 1, relief = 1 },
  mode = "preview",
) {
  const scene = scenes.find((s) => s.id === id);
  if (!scene || !["preview", "final", "blend"].includes(mode))
    throw Error("Unknown scene or mode");
  const data = layout(seed ?? scene.seed, { spread, relief });
  const cwd = await mkdtemp(join(tmpdir(), "nexus-environment-"));
  try {
    await writeFile(join(cwd, id + ".json"), JSON.stringify(data));
    const args = [
      "-b",
      "--factory-startup",
      "-t",
      "2",
      "--python-exit-code",
      "1",
      "-P",
      stage,
      "--",
      id,
      ...(mode === "preview" ? ["640", "4"] : ["1600", "12"]),
    ];
    await promisify(execFile)("blender", args, {
      cwd,
      timeout: 240000,
      maxBuffer: 4194304,
      env: {
        ...process.env,
        SAVE_BLEND: mode === "blend" ? "1" : "",
        BUILD_ONLY: mode === "blend" ? "1" : "",
      },
    });
    return await readFile(
      join(cwd, id + (mode === "blend" ? ".blend" : ".png")),
    );
  } finally {
    await rm(cwd, { recursive: true, force: true });
  }
}
if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(resolve(process.argv[1])).href
) {
  const [, , id, mode = "preview", seed, spread, relief] = process.argv;
  const number = (x) => (x === undefined ? undefined : Number(x));
  const bytes = await render(
    { id, seed: number(seed), spread: number(spread), relief: number(relief) },
    mode,
  );
  await writeFile(id + (mode === "blend" ? ".blend" : ".png"), bytes, {
    flag: "wx",
  });
}
