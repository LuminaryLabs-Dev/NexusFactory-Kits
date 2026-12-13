# Environment kits

Run from the Kits repository root with Node 20 or newer. List the ten generator IDs, recommended seeds and parameter schemas with `await invoke("discover", {query:"factory-environment-"})` after importing invoke from src/api/index.js.

```js
import {invoke} from "./src/api/index.js";
const request={kitId:"factory-environment-mills",seed:4948,params:{spread:1,relief:1}};
const scene=await invoke("generate",request);
const {layout}=scene.artifact.metadata;
const check=await invoke("validate",{request,digest:scene.digest});
const bytes=await invoke("export",{request,format:"glb"});
```

The GLB is a Y-up layout mesh of the 77 × 47 field, anchors and connecting links. The ten individual Python generators interpret those inputs to build the detailed Z-up scene. The pipeline digest identifies the unscaled noise and graph operator results. Use the full recipe digest to verify parameter changes including relief. The default scenes replay the original operator digests in src/environments/scenes.js.

## Render locally

Install Blender 4.3 on PATH. Run these commands in a writable directory with no matching output files. For example, from the repository root on a clean checkout run one PNG command and the Blender command.

```sh
node environments/render.mjs mills preview 4948 1 1
node environments/render.mjs mills blend 4948 1 1
node environments/render.mjs reef final 9367 0.85 1.2
```

Arguments are ID, mode, unsigned 32-bit seed, point spread (0.55–1.15), relief (0.5–1.5). Omit the last three to use the reference layout. The CLI creates a fresh temporary working directory and refuses to overwrite output. The existing SDK, CLI, JSON and MCP services only generate data and layout geometry. Blender requires the separate local renderer or Studio's opt-in host.

The stage and art modules share primitives, surface shaders, mist and bloom. Review notes record historical worker iterations before integration. The archived draw and finish helpers expect a matching layout JSON and local output folders. For the optional original denoising workflow, build denoise.cpp with Intel Open Image Denoise 1.4.3 and use ImageMagick 6. The standard Blender renderer needs neither. These scenes were composed for specific cameras. Inspect new seeds before publishing them.
