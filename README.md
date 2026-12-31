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

## Manual

<!-- made:manual -->
The same manual is in the console: put the pointer on the module and press **?**.

### CM-510 Audio Flux Capacitor

#### What it is for

The CM-510 shows the ring buffer of a sound flow as a clock face. Use it to see that sound is written, where the meter reads it, and which sources go into the mix.

#### How it works

The Audio Tap writes each flow into a ring in shared memory. The eye draws that ring against UTC (Coordinated Universal Time), with 0 seconds at the top. With one or two channels, each channel is a band around the centre, the first channel outside, and one turn is 15 s. A louder sound makes the band wider, and the trace fades behind the hand. With more channels, each pair has its own hand and its own lanes. The dots over the eye are the sources that sum into the mix.

#### On the face

| No. | Control | What it does |
|---|---|---|
| 1 | **Eye** | Shows the sound of the flow around the clock. The orange arm is the write head, the present moment. The magenta arm is the point that the meter reads, a little behind it. A theme can change the colours. |
| 2 | **Hub** | The centre of the eye. It shows the seconds, the name of the flow and its format. When there is no sound to draw, it gives the reason, such as NO TAP. |
| 3 | **Source dots** | Over the eye, only with the Audio Tap and a mix that has sources. One dot for each source in the mix. The angle is the pan, the size is the level, and a dot farther out is later. A click on a dot shows the flow of that source. |

#### How to see that a flow is written

1. Start the Ward-Beck Audio Tap.
2. Hold the key of INPUT 1 to open the list of inputs.
3. Pick the source that you want to see.
4. Look at the centre of the Eye and read the name of the flow.
5. Look for a trace behind the orange arm.

**Result:** The trace grows behind the orange arm and is wide where the sound is loud.

#### How to find a source in the mix

1. Select the main mix of the console as the input.
2. Look at the Source dots over the Eye.
3. Find a large dot: that source is loud.
4. Click the dot.

**Result:** The eye shows the flow of that one source.

#### How to read a flow of 5.1 channels

1. Hold the key of INPUT 1 to open the list of inputs.
2. Pick a flow that has six channels.
3. Follow the red hand for channels 1 and 2.
4. Follow the green hand for channels 3 and 4.
5. Follow the blue hand for channels 5 and 6.

**Result:** In each pair, the odd channel is inside in the colour of the hand, and the even channel is outside in white.

#### If something is wrong

| What you see or hear | Why | What to do |
|---|---|---|
| The centre shows NO TAP. | The Audio Tap does not run on this computer. | Start the Ward-Beck Audio Tap. |
| The hands turn, but there is no trace. | The flow is written, but it is silent. | Play sound in the source, or select a different input. |
| There are no dots over the eye. | The Audio Tap does not run, or the mix has no source. | Start the Audio Tap and open a fader of a source. |

#### Good to know

- CM-511 Flux Readings shows the numbers of the same ring. It is on the second tab of the bucket.

### CM-511 Flux Readings

#### What it is for

The CM-511 gives the numbers that belong to the eye of the CM-510. Use it to see how far the meter is behind the writer, and how large the ring of the flow is.

#### How it works

The readings come from the ring of the flow that the CM-510 draws. They change at most four times each second, and only while the eye runs. With no flow, the screens show a dash or NO RING DATA.

#### On the face

| No. | Control | What it does |
|---|---|---|
| 1 | **NTP TIME UTC** | Shows the time of day in UTC (Coordinated Universal Time), with milliseconds. |
| 2 | **METER READ HEAD** | Shows the second at which the meter reads, and below it the lag behind the writer in ms. |
| 3 | **WRITE HEAD** | Shows the place in the ring where the Tap writes now, and below it the length of the ring in seconds. |
| 4 | **BUFFER & SHM** | Shows the size of the ring in frames and seconds. Below it are the megabytes, the channels and the type of ring in shared memory. |
| 5 | **QUANTUM** | Shows how many frames the Tap writes at a time, with the time in ms and the sample rate in kHz. |
| 6 | **SLIP RATE** | Shows 0.00 PPM and SMPTE 2059-1. This text is fixed: it is not a measurement. |

#### How to read the lag of the meter

1. Start the Ward-Beck Audio Tap.
2. Hold the key of INPUT 1 to open the list of inputs.
3. Pick the source that you want to see.
4. Open the first tab and make sure that the eye turns.
5. Go back to the CM-511.
6. Read the line below METER READ HEAD.

**Result:** The line gives the time in ms between the writer and the meter.

#### How to read the format of a ring

1. Select the flow as the input of the console.
2. Read BUFFER & SHM for the length and the number of channels.
3. Read QUANTUM for the block and the sample rate.

**Result:** You know how much sound the ring keeps and in what steps it is written.

#### If something is wrong

| What you see or hear | Why | What to do |
|---|---|---|
| The screens show a dash and NO RING DATA. | There is no flow, or the Audio Tap does not run. | Start the Audio Tap and select one of its flows as the input. |
| The numbers do not change. | The eye is not on the screen, so nothing reads the ring. | Open the tab of the CM-510, then look again. |
<!-- /made:manual -->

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
