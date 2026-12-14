import test from "node:test";
import assert from "node:assert/strict";
import { resolve, producers, requestFor } from "../src/producers.js";
import { invoke } from "../src/api/index.js";
for (const p of producers)
  test("validated producer parity " + p.id, async () => {
    const r = await invoke("generate", requestFor(p, p.defaults));
    assert(r.valid);
    const values = { input: p.defaults };
    for (const step of p.steps) {
      const op = resolve(step.use);
      assert.equal(op.version, step.version);
      values[step.id] = op.execute(
        Object.fromEntries(
          Object.entries(step.bind).map(([k, v]) => {
            const [id, key] = v.split(".");
            return [k, values[id][key]];
          }),
        ),
      );
    }
    assert.deepEqual(values[p.steps.at(-1).id].value, r.artifact);
  });
