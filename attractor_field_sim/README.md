# Attractor Field Representation Simulator

This is a small, self-contained browser simulation of the symbolic pattern we established:

- `A`, `B`, `C` are attractors.
- `D` is the current representation.
- `Weight` determines attractor pull.
- `Drift` determines motion, momentum, and instability.
- `Grounding` determines anchoring, damping, and coherence.

## How to run

### Option 1: Open directly

1. Unzip the package.
2. Open `index.html` in Chrome, Edge, Firefox, or Safari.

No install is required.

### Option 2: Run with a local server

From inside the unzipped folder:

```bash
python -m http.server 8000
```

Then open:

```text
http://localhost:8000
```

## What is included

- `index.html` — the app shell
- `styles.css` — the visual design
- `simulation.js` — the algorithm and rendering logic
- `README.md` — these instructions

## Presets

The app includes the 20 named combinations:

1. Quiet diffusion
2. Quiet grounded neutrality
3. Diffuse wandering
4. Grounded exploration
5. Heavy unresolved pull
6. Stable coherence
7. Turbulent competition
8. Controlled turbulence
9. Quiet A-bias
10. Stable A-lock
11. A-vortex
12. Guided A-flow
13. Quiet B-bias
14. Stable B-lock
15. B-vortex
16. Guided B-flow
17. Quiet C-bias
18. Stable C-lock
19. C-vortex
20. Guided C-flow

## Algorithm sketch

The simulation updates `D` like this:

```text
D_next = D_current
       + weighted_attractor_pull(A, B, C)
       + drift_motion
       + grounding_correction
```

Or compactly:

```text
D moves according to weighted attractor pull,
is disturbed by drift,
and is stabilized by grounding.
```

## Tuning

Use the sliders to adjust:

- A weight
- B weight
- C weight
- Drift
- Grounding

The state label updates automatically when the settings match one of the established combinations.
