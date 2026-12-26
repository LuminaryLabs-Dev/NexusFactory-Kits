#!/usr/bin/env node
import { createServer } from "node:http";
import { createInterface } from "node:readline";
import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { resolve } from "node:path";
import { commands, createFactory } from "../src/api/index.js";

const [command, arg] = process.argv.slice(2);
const root = resolve(process.env.NEXUS_FACTORY_HOME ?? ".nexusfactory");
const library = new Map();
const invoke = createFactory({ library });
const json = (x) => JSON.stringify(x);
const descriptions = {
  observe: "List inputs, outputs, inventory counts and commands.",
  discover:
    "Search the unified library by query, maturity stage and status. Planned work is separate.",
  decompose: "Supply goal or ids to list prerequisites and unsupported work.",
  compose: "Resolve goal, kitId, nodes or spec into an execution plan.",
  generate: "Run goal with data or kitId with seed and params. Optionally pin kitVersion and require production.",
  simulate:
    "Run a seeded recipe. Use coastal settlement with years and seed for history.",
  validate: "Replay request and compare its optional digest.",
  repair:
    "Retry request using bounded alternatives or repair rim-fit or coastal roof joints.",
  register: "Save local recipe using request and digest from a passing run.",
  export: "Export request as JSON evidence or format glb as base64.",
};
async function call(name, data = {}) {
  if (data.recipeId) {
    if (!/^[a-f0-9]{64}$/.test(data.recipeId)) throw Error("Invalid recipe ID");
    const file = resolve(root, data.recipeId + ".json");
    if (existsSync(file))
      library.set(data.recipeId, JSON.parse(readFileSync(file, "utf8")));
  }
  const out = await invoke(name, data);
  if (name === "register") {
    mkdirSync(root, { recursive: true });
    const file = resolve(root, out.id + ".json");
    if (!existsSync(file)) writeFileSync(file, json(out), { flag: "wx" });
  }
  return out instanceof Uint8Array
    ? { format: "glb", base64: Buffer.from(out).toString("base64") }
    : out;
}
async function rpc({ id, method, params }) {
  if (id === undefined) return;
  const reply = { jsonrpc: "2.0", id };
  if (method === "initialize")
    reply.result = {
      protocolVersion: [
        "2024-11-05",
        "2025-03-26",
        "2025-06-18",
        "2025-11-25",
      ].includes(params?.protocolVersion)
        ? params.protocolVersion
        : "2025-06-18",
      capabilities: { tools: {} },
      serverInfo: { name: "nexusfactory", version: JSON.parse(readFileSync(new URL("../package.json", import.meta.url))).version },
    };
  else if (method === "ping") reply.result = {};
  else if (method === "tools/list")
    reply.result = {
      tools: commands.map((name) => ({
        name,
        description: descriptions[name],
        inputSchema: { type: "object", additionalProperties: true },
      })),
    };
  else if (method === "tools/call") {
    try {
      reply.result = {
        content: [
          {
            type: "text",
            text: json(await call(params.name, params.arguments)),
          },
        ],
      };
    } catch (e) {
      reply.result = {
        isError: true,
        content: [{ type: "text", text: e.message }],
      };
    }
  } else reply.error = { code: -32601, message: "Method not found" };
  console.log(json(reply));
}
if (command === "mcp") {
  for await (const line of createInterface({ input: process.stdin })) {
    try {
      await rpc(JSON.parse(line));
    } catch {
      console.log(
        json({
          jsonrpc: "2.0",
          id: null,
          error: { code: -32700, message: "Invalid JSON" },
        }),
      );
    }
  }
} else if (command === "serve") {
  const server = createServer(async (req, res) => {
    res.setHeader("Content-Type", "application/json");
    if (
      req.method !== "POST" ||
      req.url !== "/invoke" ||
      req.headers.origin ||
      req.headers.host !== "127.0.0.1:" + server.address().port ||
      req.headers["content-type"]?.split(";")[0] !== "application/json"
    ) {
      res.writeHead(403);
      res.end("{}");
      return;
    }
    try {
      let body = "";
      req.setEncoding("utf8");
      for await (const part of req) {
        body += part;
        if (body.length > 1048576) throw Error("Request too large");
      }
      const { command, input } = JSON.parse(body);
      res.end(json(await call(command, input)));
    } catch (e) {
      res.writeHead(400);
      res.end(json({ error: e.message }));
    }
  });
  server.listen(Number(arg ?? 4180), "127.0.0.1", () =>
    console.error("Listening on 127.0.0.1:" + server.address().port),
  );
} else {
  try {
    console.log(
      json(
        await call(
          command,
          JSON.parse(
            arg ??
              (process.stdin.isTTY
                ? "{}"
                : readFileSync(0, "utf8").trim() || "{}"),
          ),
        ),
      ),
    );
  } catch (e) {
    console.error(json({ error: e.message }));
    process.exitCode = 1;
  }
}
