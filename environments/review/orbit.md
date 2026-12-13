# Orbit

A cinematic orbital solar shipyard with a lit transfer ring, factory docks, articulated arrays, service gantries, and a ringed planet beyond.

## NexusFactory use

- `F['points']` sets the dock-module layout around the station ring; each point also receives a local height sampled from the Factory field.
- `F['tree']` becomes the cyan transfer corridor network between modules, with relay pylons at longer edges.
- `noise(x, y)` shapes the central ring track, module elevations, and service structures.

## Run history

1. First draft (`bash draw orbit 480 3`): the near side of the planet occluded most of the station.
2. Revised: moved the planet to the far side of the scene, increased area-light power to reveal the metallic yard, and tightened the camera so the station fills the foreground while the planet remains a cropped backdrop.
3. Final: rendered the revised composition at 1600×900, 12 samples.

## Limitations

Static scenic render; no ships or station components move. The ringed planet is a scenic backdrop, and the station is presented as a compact tabletop-scale model.
