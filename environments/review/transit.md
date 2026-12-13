# Transit

**Concept:** A rainy neon night above an elevated metro line threading a tightly packed futuristic city.

**Factory data:** The twelve seeded `F['points']` place the landmark towers in the far skyline, with each normalized point mapped into a 65-unit city span. `F['tree']` connects those landmarks through luminous elevated skybridges. Additional towers fill middle and near layers; window patterns and lit states are deterministically varied by the shared seeded random generator.

**Run history:**

- Draft: `bash draw transit 480 3`. The city read as a luminous skyline, but the train blended into the elevated guideway and the foreground lacked context.
- Revision: Moved the guideway closer to camera, added a continuous illuminated deck, guardrails, marker lamps, and full-height piers; enlarged the cars and used a pale emissive body, distinct crown fins, puddle reflections, and a close cool key light.
- Current draft: `transit.png`. The train and supporting structure now read distinctly against the tower facades; low-sample preview remains grainy.
- Final: `bash draw transit 1600 12` completed successfully. Reviewed the 1600×900 output at `transit.png`.

**Limitations:** Rain is represented by sparse slanted streaks rather than a particle field. Reflections are stylized colored wet-ground panels, not ray-traced puddle simulation; neon signage is abstract and contains no text.
