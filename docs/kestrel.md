# Kestrel crew station

Use the existing Factory catalog for static mesh assets. The registered IDs are
`factory-object-vehicle-kestrel-` followed by a component name exported in
`kitIds` in [the shared generator](../src/kestrel/index.js). The
[registrations](../src/kestrel/registry.js) declare the component dependencies.

For articulated hosts, use the same generator directly. The result contains only data.

```js
import { generateKestrel } from './src/kestrel/index.js'
const seat = generateKestrel('seat', {seed: 47, gravity: 1, wear: 0.3, lod: 0})
```

The generator accepts a 32-bit unsigned seed, control value and wear in [0,1],
gravity in [0.05,4], a reality index in [0,2] and detail level 0 or 1.
Keep the seed, all input values and source revision to reproduce a tile.
Detail 1 reduces small parts while preserving the mounting points.
Local units are metres, Y points up and the seated eye looks toward negative Z.
Use the action and role metadata of the returned hierarchy to bind controls.
The [Three.js adapter](../src/kestrel/view.js) adds instrument legends.
A registry GLB carries fixed geometry and materials. Moving joints, text and live
telemetry belong to the host. The game owns its crew, flight state and story.

Run `npm ci`, `npm run registry:build` and `npm run validate` in this repository.
In NexusFactory-Studio open Kestrel, choose the component and enter the seed.
Use the original sheet manifest to check parameter and model identity.

## Interaction fixtures

For the XR lab and physical hosts, request the same articulated model with
optional interaction data from [fixtures.js](../src/kestrel/fixtures.js).

```js
import { generateFixture } from './src/kestrel/fixtures.js'
import { buildModel } from './src/kestrel/view.js'

const fixture = generateFixture('door', {seed: 47, value: 0})
const root = buildModel(THREE, fixture)
const {anchors, constraint} = fixture.interaction
const handle = anchors[0].position
const hinge = root.getObjectByName(constraint.node)
```

All 20 Kestrel IDs work. Seven extra host fixtures use the same part grammar.
The door, drawer, handrail, orange, cell, container and tool are direct
compositions. Their IDs stay outside the static asset catalog. Their initial
control value is zero. Existing components keep their original defaults.

- Positions, including the primary contact at index zero, are in the fixture's
  root frame at the generated pose. Apply the parent transform when placing the
  fixture. During motion, follow the named moving node or resample the pose.
- For a driven joint, use the signed local axis and its absolute limits in
  metres or radians. The stick's second axis controls roll. Its generated
  pitch follows a linear contact displacement and therefore a nonlinear angle.
- The box or sphere is a broad-phase proxy for selection. Use the actual
  component surfaces for precise contact. Loose objects supply mass in kg.
  Zero mass indicates mounted equipment. Container grips support two hands.
- Actions and outputs describe available interactions. The consumer binds
  those to its rig, solver, actuators and persistence. Treat the fixture's
  manufacturing gravity as fixed. Apply live gravity to simulation state.

Run `node --test tests/kestrel-fixtures.test.mjs` to check the fixture contract,
motion limits, contact locations and backwards compatibility.
