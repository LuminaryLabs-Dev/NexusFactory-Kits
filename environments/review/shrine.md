# Shrine

An autumn Japanese garden diorama with a vermilion arched bridge, reflecting koi pond, lantern path, and open timber pavilion.

## NexusFactory use

- `F['points']` determines outer grove tree placement. The normalized nodes are remapped into a perimeter planting ring so the seeded layout remains visible without merging crowns into a single clump.
- `F['tree']` draws a stone stepping trail, with each graph edge expressed as a sequence of inlaid stones.
- `noise(x, y)` drives terrain relief, node stones, and tree heights, so the field visibly shapes the island and planting variation.

## Run history

1. First draft (`bash draw shrine 480 3`): bridge read as a broad orange mass and the pond was too dark. Diagnosed two bridge railing posts passing `10` as the rod's top radius instead of segment count; corrected to `n=10`.
2. Revised: rotated the bridge crossing to the pond's short axis so its arch reads in elevation; brightened the water, spread Factory-driven grove placements around the perimeter, and removed solid roof slabs that crowded the pavilion courtyard.
3. Final: lowered pond and koi to the garden waterline, tightened the camera around the bridge and pavilion, and moved the entry torii inside the frame. Rendered at 1600×900, 12 samples.

## Limitations

Static scenic render; koi, leaves, and lanterns do not animate. The garden is composed as a small island stage with a deliberate dark surround.
