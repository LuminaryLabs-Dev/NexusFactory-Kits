# MILLS — Tulip Country at Golden Hour

A warmly lit Dutch countryside vignette with a prominent masonry windmill, sail lattice, winding canal, farmsteads, hedges, and graphic bands of color across a rolling tulip plain.

## Factory usage

The supplied `F['field']`, through `noise(x,y)`, drives the full terrain and crop elevation. `F['points']` locate farmsteads and secondary windmills; hull anchors determine windmill sites. `F['tree']` MST edges guide the network of narrow rural lanes. Factory anchors also create irregular openings in flower rows, giving the landscape a seeded, site-specific layout. The terrain apron extends beyond the frame to avoid visible edges.

## Run history

- Initial 480×270, 3-sample preview: palette and Dutch silhouettes were established, but flowers read as tiny speckles and the farm setting lacked depth.
- Revision: enlarged and layered tulip meshes, moved the camera closer and lower to the hero mill, added visible door detail, window mullions, diagonal sail bracing, fence rails and diagonals, and deeper hills; removed clipped cloud forms and widened the terrain apron.
- Final: 1600×900, 12 samples and AgX medium-high contrast via shared stage.

## Observations and limits

The scene reads as a composed landscape illustration, with the main mill as the visual anchor and smaller mills receding into the field. Flower heads are batched into stripe meshes for efficient scene complexity. No external image assets are used.
