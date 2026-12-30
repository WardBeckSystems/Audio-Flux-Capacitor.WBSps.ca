/*! Copyright (c) 2016 Tony Kuzub, contributor and maintainer (i@like.audio). Licensed under the Apache License, Version 2.0 (http://www.apache.org/licenses/LICENSE-2.0). Ward-Beck Systems is a trademark (Ward-Beck.com - Ward-Beck.ca). */
/**
 * The last 15 seconds of a flow for the audio flux capacitors, and the clock that all eyes turn by.
 *
 * Why: the user wants each audio flux capacitor to be 15 seconds long, with its hand at the top at the top of the hour (user, 2026-12-16:
 * "make them 15 seconds and be sure that at the top of the clock is always where they point at the top of the hour").
 * The rings of the Tap are 2 to 10 seconds long, so the page keeps the min/max steps of each ring as they come.
 *
 * - 15 seconds and 60 seconds divide the hour, so a hand that turns by the UTC (Coordinated Universal Time) clock is at the top at each hour (and, for the 15 seconds
 *   eyes, at :00, :15, :30 and :45).
 * - Each step of a ring is taken one time, when its write head is past it. A step has the time of the clock: the offset
 *   between the ring and the clock is eased, so the drawing does not shake with the polls.
 *
 * Why a separate file: the eyes (flux-capacitor.ts, quad-flux.ts) draw; this file keeps the audio. It has no DOM (Document Object Model).
 * Test: tools/check-flux.mjs.
 */

/** One turn of an audio flux capacitor, in seconds. */
export const FLUX_TURN_SECONDS = 15;
/** One turn of a swim-lane eye, in seconds: shared by its hands (15 seconds each for four pairs, 20 seconds for three). */
export const QUAD_TURN_SECONDS = 60;
/**
 * Gives the swim lanes of an eye for `channels` channels: the hands (each a lane of the clock with its share of the turn)
 * and the channels of each hand.
 *
 * Why: the rule of each eye (user, 2026-12-16: "anything more than 1 should be put into a swim lane until there are 2 per
 * swim lane … a rule of the eye and channel counts"). One pair has one hand. More go on as a pool's pace clock does: a
 * hand for each pair, two channels a hand, the turn shared out by the pairs: 6 channels three hands, a third (20 seconds)
 * each (user, 2026-12-17: "this should be 3rds because it's only 6 channels", "then 20 seconds per division now");
 * 8 channels four, 16 channels eight; more than that go deeper.
 */
export function fluxLanes(channels: number): { hands: number; used: number; per: number } {
  const hands = channels <= 2 ? 1 : Math.min(8, Math.ceil(channels / 2));
  const per = Math.max(2, 2 * Math.ceil(channels / (2 * hands)));
  return { hands, used: Math.ceil(channels / per), per };
}

/** The length of one kept step, in seconds, and how many are kept (15 seconds). */
const STEP_SECONDS = 0.025;
const STEPS = Math.ceil(FLUX_TURN_SECONDS / STEP_SECONDS);
const FULL_TURN = Math.PI * 2;

/** Gives the angle of the time `time` (unix seconds) on an eye with a turn of `turn` seconds: 0 of each turn at the top, clockwise. */
export const fluxAngle = (time: number, turn: number): number => (((time % turn) + turn) % turn) / turn * FULL_TURN - FULL_TURN / 4;

/** A flow in the shape of /api/mxl/rings. */
export interface FluxFlow {
  flow_id?: string; sample_rate?: number; buffer_length?: number; write_head: number; channel_count?: number;
  channels?: ({ max?: ArrayLike<number>; min?: ArrayLike<number> } | null)[];
}

/** The kept audio of one flow. */
export class FluxTrack {
  private maximums: Float32Array[];
  private minimums: Float32Array[];
  /** The number of the step that each place holds. Why: a place of an old turn is not drawn. */
  private holds = new Float64Array(STEPS).fill(-1);
  /** The samples that the write head has gone, counted on through the laps of the ring. */
  private head = 0;
  private lastHead = -1;
  private lastAt = 0;
  /** The next step of the ring to take. */
  private next = 0;
  /** The clock minus the ring's time, in seconds (eased). */
  private offset = 0;

  constructor(readonly channels: number) {
    this.maximums = Array.from({ length: channels }, () => new Float32Array(STEPS));
    this.minimums = Array.from({ length: channels }, () => new Float32Array(STEPS));
  }

  /** Takes what is new in `flow` at the time `now` (unix seconds). Why: the eyes call it at each drawing; the same ring does nothing. */
  take(flow: FluxFlow, now: number): void {
    const bins = flow.channels?.find((channel) => channel?.max)?.max?.length ?? 0;
    const sampleRate = flow.sample_rate || 48000, bufferLength = flow.buffer_length || 480000;
    if (!bins || flow.write_head === this.lastHead) return;
    const per = bufferLength / bins;
    const gone = now - this.lastAt;
    let samplesGone = this.lastHead < 0 ? 0 : (((flow.write_head - this.lastHead) % bufferLength) + bufferLength) % bufferLength;
    // The laps between two looks (the tab was hidden).
    if (this.lastHead >= 0) samplesGone += Math.max(0, Math.round((gone * sampleRate - samplesGone) / bufferLength)) * bufferLength;
    if (this.lastHead < 0 || Math.abs(samplesGone / sampleRate - gone) > 1) {
      // The first look, or the ring began again: the whole ring is new.
      this.holds.fill(-1);
      this.head = bufferLength + flow.write_head;
      this.next = 0;
      this.offset = now - this.head / sampleRate;
    } else {
      this.head += samplesGone;
      const drift = now - this.head / sampleRate - this.offset;
      this.offset += Math.abs(drift) > 0.5 ? drift : drift * 0.05;
    }
    this.lastHead = flow.write_head;
    this.lastAt = now;
    const end = Math.floor(this.head / per);
    for (let bin = Math.max(this.next, end - bins + 1); bin < end; bin++) {
      const from = bin % bins;
      // Every step that the bin covers: a bin can be longer than a step (27.8 milliseconds in the browser's ring), and
      // one step for each bin left empty slits round the eye (user, 2026-12-29: "why are there segements in this flux?").
      const firstStep = Math.floor((bin * per) / sampleRate / STEP_SECONDS + 1e-6);
      const lastStep = Math.max(firstStep, Math.ceil(((bin + 1) * per) / sampleRate / STEP_SECONDS - 1e-6) - 1);
      for (let step = firstStep; step <= lastStep; step++) {
        const at = step % STEPS;
        const fresh = this.holds[at] !== step;
        this.holds[at] = step;
        for (let channel = 0; channel < this.channels; channel++) {
          const channelBins = flow.channels?.[channel];
          const high = Math.min(1, channelBins?.max?.[from] || 0), low = Math.max(-1, channelBins?.min?.[from] || 0);
          this.maximums[channel][at] = fresh ? high : Math.max(this.maximums[channel][at], high);
          this.minimums[channel][at] = fresh ? low : Math.min(this.minimums[channel][at], low);
        }
      }
    }
    this.next = Math.max(this.next, end);
  }

  /**
   * Calls `draw(time, low, high)` for the audio of channel `channel` of the last `age` seconds, `group` steps in one. Silence is left out.
   *
   * Why: a small eye needs fewer ticks than steps.
   */
  each(channel: number, now: number, age: number, group: number, draw: (time: number, low: number, high: number) => void): void {
    const maximums = this.maximums[channel], minimums = this.minimums[channel];
    if (!maximums) return;
    const last = Math.floor((now - this.offset) / STEP_SECONDS);
    const first = Math.max(0, last - Math.min(STEPS - 1, Math.ceil(age / STEP_SECONDS)));
    for (let groupIndex = Math.floor(first / group); groupIndex * group <= last; groupIndex++) {
      let low = 0, high = 0;
      for (let step = groupIndex * group; step < (groupIndex + 1) * group; step++) {
        const at = step % STEPS;
        if (step < 0 || this.holds[at] !== step) continue;
        if (maximums[at] > high) high = maximums[at];
        if (minimums[at] < low) low = minimums[at];
      }
      if (high !== 0 || low !== 0) draw(this.offset + (groupIndex + 0.5) * group * STEP_SECONDS, low, high);
    }
  }
  /** Gives how many steps go into one tick, so that a tick is at least `pixels` wide on a circle of radius `radius` with a turn of `turn` seconds. */
  static group(radius: number, turn: number, pixels: number): number {
    return Math.max(1, Math.round(pixels / ((FULL_TURN * radius * STEP_SECONDS) / turn)));
  }
}

/** The kept audio of each flow that an eye draws. */
const tracks = new Map<string, { track: FluxTrack; at: number }>();
/** Gives the kept audio of `flow`, with what is new in it. A flow that no eye drew for 30 seconds is let go. */
export function fluxTrack(flow: FluxFlow, now: number): FluxTrack {
  const channelCount = Math.max(1, flow.channel_count || flow.channels?.length || 1);
  const key = `${flow.flow_id ?? ''}|${flow.sample_rate}|${flow.buffer_length}|${channelCount}`;
  let kept = tracks.get(key);
  if (!kept) {
    for (const [id, entry] of tracks) if (now - entry.at > 30) tracks.delete(id);
    tracks.set(key, (kept = { track: new FluxTrack(channelCount), at: now }));
  }
  kept.at = now;
  kept.track.take(flow, now);
  return kept.track;
}

/**
 * Gives `text` cut to at most `width` pixels, with … at its end when it is cut.
 *
 * Why: it counts the kept letters down, so it always ends. The loop before it put the … back on at each turn: in a page
 * without a charset the … is three letters, the text grew for ever and took all the memory (2026-12-16).
 */
export function fitText(context: { measureText(text: string): { width: number } }, text: string, width: number): string {
  if (context.measureText(text).width <= width) return text;
  let keptLetters = text.length - 1;
  while (keptLetters > 2 && context.measureText(text.slice(0, keptLetters) + '…').width > width) keptLetters--;
  return text.slice(0, Math.max(0, keptLetters)) + '…';
}

/** Draws ticks that fade with age: one path for each of `steps` ages. Why: one stroke for each age is fast. */
export function fadeTicks(context: CanvasRenderingContext2D, steps: number, add: (path: (ageFraction: number) => Path2D | null) => void): void {
  const paths = Array.from({ length: steps }, () => new Path2D());
  add((ageFraction) => (ageFraction >= 1 ? null : paths[Math.max(0, Math.floor(ageFraction * steps))]));
  paths.forEach((path, index) => { context.globalAlpha = 1 - index / steps; context.stroke(path); });
  context.globalAlpha = 1;
}
