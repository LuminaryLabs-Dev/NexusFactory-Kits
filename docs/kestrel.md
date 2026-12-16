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
