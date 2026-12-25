# Audio-Flux-Capacitor.WBSps.ca

<!-- made:top -->
| Module | What it does | Live module | Archive document | Core code |
|---|---|---|---|---|
| **CM-510 Audio Flux Capacitor** | THE SOUND ON A CIRCLE, ONE TURN IN 15 SECONDS | [#data](https://xtm.wbsps.ca/#data) | new module | [web/flux-capacitor.ts](https://github.com/WardBeckSystems/Audio-Flux-Capacitor.WBSps.ca/blob/main/web/flux-capacitor.ts) |
| **CM-511 Flux Readings** | THE READINGS OF THE AUDIO FLUX CAPACITOR | [#data](https://xtm.wbsps.ca/#data) | new module | [web/flux-capacitor.ts](https://github.com/WardBeckSystems/Audio-Flux-Capacitor.WBSps.ca/blob/main/web/flux-capacitor.ts) |
<!-- /made:top -->

**Audio FLUX CAPACITORS** for the Ward-Beck XTM (user, 2026-12-19: "they are Audio FLUX CAPACITORS"). Their old name
was the audio eyes.

An Audio Flux Capacitor draws the sound of an MXL (Media eXchange Layer) flow on a circle. One turn is 15 seconds of
UTC (Coordinated Universal Time). The hand is at the top at the top of each hour.

## How to use

<!-- made:use -->
Open the XTM at [#data](https://xtm.wbsps.ca/#data).

**CM-510 Audio Flux Capacitor**

1. HOLD input key 1 to open the list.
2. PICK a source with sound.
3. WATCH the hand turn once in 15 seconds.
4. WATCH the trace: louder sound makes it wider.
5. WATCH one dot for each source.

**CM-511 Flux Readings**

1. WATCH the readings of the eye.
2. WATCH the level of each channel.
3. WATCH the source of the eye.
<!-- /made:use -->

1. Hold input key 1 to open the list of sources.
2. Pick a source with sound.
3. Watch the hand. It turns one time in 15 seconds.
4. Watch the trace. Louder sound makes it wider.

- The orange hand is the write head of the buffer. The magenta hand is the meter read head. A theme can change these
  colours.
- The trace is gone after 75 % of the turn.
- One or two channels show as concentric bands.
- More than two channels show as swim lanes: one hand for each pair, up to eight hands. One turn is then 60 seconds,
  and the hands share it. A trail is gone after 80 % of the way to the next hand.
- On CM-511, click a dot to show that flow.

## Ins and outs

<!-- made:io -->
In: audio; out: nothing.

It runs in the page of the XTM: no engine in the Audio Tap, so no MXL flow of its own.
<!-- /made:io -->

## Hooks and handles

<!-- made:hooks -->
### Face

| Export | File | What it is |
|---|---|---|
| `class FluxCapacitor` | [web/flux-capacitor.ts](web/flux-capacitor.ts) | Draws the audio flux capacitors. |
| `const FLUX_TURN_SECONDS` | [web/flux-history.ts](web/flux-history.ts) | One turn of an audio flux capacitor, in seconds. |
| `const QUAD_TURN_SECONDS` | [web/flux-history.ts](web/flux-history.ts) | One turn of a swim-lane eye, in seconds: shared by its hands (15 seconds each for four pairs, 20 seconds for three). |
| `fluxLanes(channels)` | [web/flux-history.ts](web/flux-history.ts) | Gives the swim lanes of an eye for `channels` channels: the hands (each a lane of the clock with its share of the turn) and the channels of each hand. |
| `const fluxAngle` | [web/flux-history.ts](web/flux-history.ts) | Gives the angle of the time `time` (unix seconds) on an eye with a turn of `turn` seconds: 0 of each turn at the top, clockwise. |
| `class FluxTrack` | [web/flux-history.ts](web/flux-history.ts) | The kept audio of one flow. |
| `fluxTrack(flow, now)` | [web/flux-history.ts](web/flux-history.ts) | Gives the kept audio of `flow`, with what is new in it. |
| `fitText(context, text, width)` | [web/flux-history.ts](web/flux-history.ts) | Gives `text` cut to at most `width` pixels, with … at its end when it is cut. |
| `fadeTicks(context, steps, add)` | [web/flux-history.ts](web/flux-history.ts) | Draws ticks that fade with age: one path for each of `steps` ages. |
| `drawQuadFlux(canvas, flow, now, over)` | [web/quad-flux.ts](web/quad-flux.ts) | Draws the eye of `flow` (null: an empty dial) into `canvas`, at the time `now` (unix seconds). |
<!-- /made:hooks -->

## Build with it

<!-- made:build -->
Build and test:

```sh
# the face, in the XTM
git clone --recurse-submodules https://github.com/WardBeckSystems/XTM.WBSps.ca && cd XTM.WBSps.ca
npm install && npx vite
```
<!-- /made:build -->

## Reuse it

<!-- made:reuse -->
- **As a face**: the XTM mounts this repo as `Audio-Flux-Capacitor.WBSps.ca/`. The face imports the parts that it shares (the module shell, the dot screens) from the `src/` of the XTM, so it runs inside the XTM or a page with that folder. The XTM uses it so (`src/views/data-stream-view.ts`):

  ```ts
  import { FluxCapacitor } from '../../Audio-Flux-Capacitor.WBSps.ca/web/flux-capacitor';
  ```
- **Licence**: Apache 2.0 ([LICENSE](LICENSE), [NOTICE](NOTICE)). Keep the notices. Ward-Beck Systems is a trademark; the licence does not cover the name.
<!-- /made:reuse -->

## Test

<!-- made:test -->
The tests and the procedure by hand: [TEST.md](TEST.md).
<!-- /made:test -->

## Where it shows in the XTM

| Place | Form |
|---|---|
| DATA view, module **CM-510 Audio Flux Capacitor** | The large capacitor |
| DATA view, module **CM-511 Flux Readings** | The readings of CM-510 and a dot for each source of the mix |
| MXL face | The first two channels (left and right) of the lit input |
| PL400 cart players | The first two channels of each player |
| PL800 cart players, S482 audio monitors, receivers | Swim lanes (more than two channels) |

## API (application programming interface)

This module has no Tap plugin and no API path of its own. The XTM reads the Audio Tap and gives the flow to the
drawing code.

| Request | What the capacitor uses |
|---|---|
| `GET /api/mxl/rings?bins=360&full=<flow id>,…` | `flows[]`: `flow_id`, `sample_rate`, `buffer_length`, `write_head`, `meter_head`, `channel_count`, `channels[]` (`min`, `max`) |

`bins` is 60 to 720. `full` names the flows that keep their `min` and `max` bins.

The code interface:

| Name | File | Use |
|---|---|---|
| `new FluxCapacitor().draw(canvas, flow, isMcDark, isMcLight, isWbsCa, compact, label)` | `web/flux-capacitor.ts` | Draws one capacitor. `flow` `null` gives an idle dial. |
| `drawQuadFlux(canvas, flow, now, over)` | `web/quad-flux.ts` | Draws the swim-lane capacitor. |
| `fluxTrack(flow, now)`, `fluxAngle(time, turn)`, `fluxLanes(channels)` | `web/flux-history.ts` | Keeps the audio and gives the angles and the lanes. |

The colours come from the `--eye-*` tokens of each theme.

## MIDI (Musical Instrument Digital Interface) 2.0

See [midi/README.md](midi/README.md) and `midi/profile.json` (draft, generated). This module has no Tap plugin, thus it
is not a MIDI 2.0 device now.

## Files

| File | Job |
|---|---|
| `web/flux-capacitor.ts` | `FluxCapacitor`: the trace, the two heads and the dial |
| `web/quad-flux.ts` | `drawQuadFlux`: the swim-lane capacitor |
| `web/flux-history.ts` | The last 15 seconds of each flow and the clock. No DOM (Document Object Model). |
| `module.json` | The cards of CM-510 and CM-511 |

## Build, test, deploy

The module is a submodule of [XTM.WBSps.ca](https://github.com/WardBeckSystems/XTM.WBSps.ca) at
`Audio-Flux-Capacitor.WBSps.ca/`. It does not build or deploy alone.

1. Clone the XTM with `git clone --recurse-submodules https://github.com/WardBeckSystems/XTM.WBSps.ca.git`.
2. Run `npm install` in the XTM.
3. Run `npm run dev` for development, or `npm run build` to build into `dist/`.
4. Run `npm run test:flux` to test the clock and the kept audio. See [TEST.md](TEST.md).

The module goes to the site with the XTM (`python3 deploy.py`, only for the owner of the site).

## Licence

Fan art by Tony Kuzub. Apache License 2.0 ([LICENSE](LICENSE), [NOTICE](NOTICE)).
