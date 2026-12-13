# Fjordlight

**Scene concept:** A low, red-roofed Nordic fishing hamlet meets a reflective blue-hour cove beneath a layered, snowy mountain wall.

## Factory data usage

`F['points']` places each hamlet cluster and its pier along the shore. `F['tree']` supplies the links for curved boardwalks between those clusters. `noise(x,y)` sampled from `F['field']` shapes the land and the grounded base and height of the mountain ridge. The seeded random state varies hut details, trees, rocks, boats, and ridge peaks.

## Run history

- Draft: `bash draw fjord 480 3` — confirmed cabin glow and shore composition; review found the mountain silhouette too dominant and the field too empty.
- Revision: lowered and moved the camera closer, exposed a cove with broken reflection streaks, added near-shore boats, and replaced the separated peak meshes with a connected, three-layer mountain range grounded into the terrain.
- Final: `bash draw fjord 1600 12` — completed; 16:9 PNG rendered at `fjord.png`.

## Observations and limitations

The cabin windows and cove reflections carry the focal contrast, with spruce clusters framing the shore. The stylized range reads as a dark faceted wall with pale snow breaks rather than realistic alpine topography; the foreground settlement remains deliberately miniature in scale.
