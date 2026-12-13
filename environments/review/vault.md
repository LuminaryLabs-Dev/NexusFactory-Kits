# The Sunken Choir

A sunken, overgrown Gothic cloister gathers around a glowing apse and shallow reflecting pools.

## Factory data

- `F['field']` drives the 100×66 terrain grid and sets the elevations used by floor stones, walls, and altar surroundings through `noise(x,y)`.
- `F['points']` place twelve garden beds with herbs and stone edging.

## Run history

- Initial draft: `bash draw vault 480 3`; rendered successfully to `vault.png`.
- Critique: the scene was severely underlit because the sun source vector placed its lamp below the floor; the first background also read as a black void.
- Revision: moved the sun above the scene, increased key/fill lighting, lightened the background, extended terrain into distant cypress silhouettes, moved the camera closer and lower, and added hanging lanterns and floor rosettes. Arch endpoints now follow matching column heights. Fixed point-index/math-constant name shadowing.
- Current draft: `bash draw vault 480 3`; rendered successfully. Final render run: `bash draw vault 1600 12`; completion recorded in `vault.final.log`.

## Limitations

The cloister is a stylized procedural ruin rather than a complete medieval complex; some arch bays remain open to suggest collapse. Low-sample draft noise is expected to clear in the final render.
