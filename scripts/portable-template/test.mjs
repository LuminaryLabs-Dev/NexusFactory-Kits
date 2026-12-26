import { strict as assert } from "node:assert";
import { createHash } from "node:crypto";
import { kit } from "./index.js";
import { readFile } from "node:fs/promises";
const examples = JSON.parse(
  await readFile(new URL("./examples.json", import.meta.url)),
);
const record = JSON.parse(
  await readFile(new URL("./lifecycle.json", import.meta.url)),
);
if (["scaffolded", "archived"].includes(kit.manifest.lifecycle.stage))
  await assert.rejects(kit.services.generate(examples[0]));
else
  for (const [i, request] of examples.entries()) {
    const a = await kit.services.generate(request);
    assert.equal(
      a.deterministicHash,
      (await kit.services.generate(request)).deterministicHash,
    );
    assert.ok(kit.services.validate(a).valid);
    const { bytes } = kit.services.export(a);
    assert.ok(bytes.length > 100);
    if (record?.evidence?.configurations)
      assert.equal(
        createHash("sha256").update(bytes).digest("hex"),
        record.evidence.configurations[i],
      );
  }
console.log(
  kit.manifest.id,
  kit.manifest.version,
  kit.manifest.lifecycle.stage,
);
