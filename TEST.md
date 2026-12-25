# Test: Audio Flux Capacitor (CM-510, CM-511)

## Automated test

Run this command in the XTM ([XTM.WBSps.ca](https://github.com/WardBeckSystems/XTM.WBSps.ca)):

```sh
npm run test:flux
```

The command runs `tools/check-flux.mjs` on `web/flux-history.ts`. It checks these items:

| Check | What it checks |
|---|---|
| Clock | Each hand is at the top at the top of the hour |
| Lanes | The count of hands and channels for 1 to 64 channels |
| Text | A cut label always ends |
| Audio | 15 seconds of a 2-second ring are kept, each step at its time |
| Gap | A hidden tab leaves a gap, not old audio |

The test does not check the drawing on the canvas.

## Test by hand

1. Open the DATA view. Hold input key 1 and pick a source with sound.
2. Make sure that the hand of CM-510 turns one time in 15 seconds.
3. Make sure that the hand is at the top at second 0, 15, 30 and 45 of the UTC clock.
4. Stop the sound. Make sure that the trace is gone before the hand comes back.
5. Make sure that CM-511 shows the readings.

Last test by hand: not recorded.
