# The Blue Reliquary

A polar research camp occupies the fractured floor of a luminous glacial geode, ringed by enormous blue crystal spires.

## Factory data

- `F['field']` drives the 100×66 ice-floor relief through `noise(x,y)` and supplies heights for plates, shards, tents, and snow drifts.
- `F['points']` position twelve expedition tent stations.
- `F['tree']` links the stations with a glowing survey trail and markers.

## Run history

- Initial draft: `bash draw frost 480 3`; rendered successfully to `frost.png`.
- Critique: tents, spires, frozen plates, and the camp-network trail were legible, but the sun vector aimed from below the floor and made the palette too dim.
- Revision: moved the sun above the scene, raised area fill, extended the floor and added a distant ice wall, then moved the camera closer and lower. Added a foreground scientist and survey rig, then pulled the camera back slightly to keep near tents in frame. Fixed point-index/math-constant name shadowing.
- Current draft: `bash draw frost 480 3`; rendered successfully. Final render run: `bash draw frost 1600 12`; completion recorded in `frost.final.log`.

## Limitations

This is a stylized geode interior with a deliberate crystalline skyline. Low-sample draft noise is expected to clear in the final render.
