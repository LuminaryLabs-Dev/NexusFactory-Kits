# Sun Gate Citadel

**Scene concept:** A terracotta desert citadel and its banners rise above a sunlit market, oasis, and caravan approach.

## Factory data usage

`F['points']` positions the district centers used by the citadel and surrounding dwellings. The citadel occupies every third point to retain clear separation while the full point set remains the route network. `F['tree']` supplies the caravan-road links between districts. `noise(x,y)` sampled from `F['field']` shapes the dunes, settles the rocky horizon, and forms a shallow depression beneath the oasis. Seeded random values vary the market, palms, and surface details.

## Run history

- Draft: `bash draw dune 480 3` — established the warm terracotta palette, citadel clusters, and oasis; review found the skyline too uniformly polygonal and dense.
- Revision: reduced the number of citadel districts, lowered the camera, added a foreground processional causeway, made palm crowns from fan-shaped leaves, and broadened and grounded the distant rocky ridge. The oasis depression was enlarged and the pool raised slightly to read in the final composition.
- Final: `bash draw dune 1600 12` — completed; 16:9 PNG rendered at `dune.png`.

## Observations and limitations

The monumental gates, red masonry, banners, causeway, and oasis establish the focal hierarchy. The low-poly market and ridge remain visibly stylized; the near-foreground pool partly enters the frame edge to reinforce depth.
