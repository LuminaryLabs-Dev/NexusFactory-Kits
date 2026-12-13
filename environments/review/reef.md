# Reef

**Concept:** A twilight coral forest seen from inside the shallows, with bright schools of fish crossing above a densely branching garden.

**Factory data:** `noise(x, y)` samples `F['field']` to shape the expansive seafloor and the height of each coral base. The twelve seeded `F['points']` are mapped from normalized coordinates into a 70-unit reef region; each point anchors a colony. `F['tree']` edges become raised reef ribs between these colony anchors. This makes both terrain and coral layout respond to the supplied factory seed and structure.

**Run history:**

- Draft: `bash draw reef 480 3`. The first composition had opaque geometric light panels, a dark angular reef wall, and small distant coral forms.
- Revision: Removed the panels and hard wall, expanded the seafloor beyond the camera view, added a broken far reef crown, increased the size and number of close branching colonies, and brought the fish school forward and enlarged it. Brighter broad area lights replace visible shafts.
- Current draft: `reef.png`. It reads as a close garden with a clear fish school and no visible terrain boundary; very low-sample preview remains grainy.
- Final: `bash draw reef 1600 12` completed successfully. Reviewed the 1600×900 output at `reef.png`.

**Limitations:** The scene uses broad, non-volumetric light rather than simulated underwater scattering. Fish are stylized silhouettes, and the distant reef crown is intentionally simple at this camera scale.
