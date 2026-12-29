---
name: lss-replay
description: "Change or debug the portfolio’s LSS-01 recorded simulation, sandbox routing, keyboard project tabs or SVG and WebGL fallback. Excludes the original USV training project, JejakBatik gallery and general portfolio layout."
---

# Verify LSS-01 on the portfolio

Example request — “Check why selecting Sandbox stops keyboard navigation.”

Start at the root containing [package.json](../../../package.json). Use [verification setup](../../../README.md#verification). For page edits follow `$frontend-design` and [DESIGN.md](../../../DESIGN.md). Review [run provenance](../../../README.md#lss-01) before changing any numbers.

| Action | Source | Expected result |
| --- | --- | --- |
| Focus Overview and press ArrowRight | [dist/script.js](../../../dist/script.js) and [markup](../../../dist/index.html) | Focus, active panel and visible media all move to Source plot. |
| End on the time slider | [src/simulation.js](../../../src/simulation.js) and [samples](../../../src/trajectory.json) | The recorded run ends at 44.5 s and 51.2 m. Keep slider bounds, readout and copy consistent. |
| Switch to Sandbox, select the start, then press Enter on the grid | [src/navigation.js](../../../src/navigation.js) and the simulation’s event handlers | Reject the start, then route around fixed obstacles. Keep planner output separate from the recorded samples. |
| Scroll the map into view | [src/vessel.js](../../../src/vessel.js) | The optional canvas enhances the SVG. Without the bundle the SVG boat still moves. Without JavaScript the plot and notes remain readable. |

Run `npm run build` then `npm test -- --grep 'LSS-01|without JavaScript'`. Expect both projects to pass. The tests exercise the shipped files. For stale behavior check the build output in `dist/simulation.js` and `dist/vessel.js` before debugging the source. For route errors check the conversion from SVG y to metres and the clearance radius. Review the actual hull alignment and overlays visually. The runner stops the server automatically. Keep captures outside the repository.
