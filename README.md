# Audio-Flux-Capacitor.WBSps.ca

**Audio FLUX CAPACITORS** for the Ward-Beck XTM (user, 2026-12-19: "they are Audio FLUX CAPACITORS"; they were the
audio eyes): the sound of a flow drawn on a circle, one turn in 15 seconds, the hand at the top at the top of every
hour. Module **CM-510 Audio Flux Capacitor** (the XTM's DATA view), and the one on every cart player (PL400 stereo,
PL800 eight lanes) and on the MXL face.

| File | What |
|---|---|
| `web/flux-capacitor.ts` | `FluxCapacitor`: draws a flow's ring buffer on a canvas: the trace, the write head and the meter read head, the dial |
| `web/quad-flux.ts` | `drawQuadFlux`: the swim-lane capacitor, a hand for each stereo pair (the S482, the PL800) |
| `web/flux-history.ts` | the 15 s kept of each flow and the clock every capacitor turns by (`fluxTrack`, `fluxAngle`, `fluxLanes`); no DOM |

Mounted in [XTM.WBSps.ca](https://github.com/WardBeckSystems/XTM.WBSps.ca) at `Audio-Flux-Capacitor.WBSps.ca/`. Its test is
the XTM's `npm run test:flux` (tools/check-flux.mjs). The colours come from each theme's `--eye-*` tokens.

Fan art by Tony Kuzub. Apache License 2.0 (LICENSE, NOTICE).
