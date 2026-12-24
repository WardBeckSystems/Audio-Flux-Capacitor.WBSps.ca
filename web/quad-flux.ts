/*! Copyright (c) 2016 Tony Kuzub, contributor and maintainer (i@like.audio). Licensed under the Apache License, Version 2.0 (http://www.apache.org/licenses/LICENSE-2.0). Ward-Beck Systems is a trademark (Ward-Beck.com - Ward-Beck.ca). */
/**
 * The swim-lane audio flux capacitor: each stereo pair has a hand of its own on one clock (the S482, and each eye of more than two
 * channels).
 *
 * Why: the user asked for it (user, 2026-12-16, with a drawing: "a variant of the audio eye … 8 channel … instead of
 * fading after 75 percent they fade after 20 percent and 4 of them draw simultaneously as 4 stereo pairs. Think about a swim lane
 * clock where you have 4 quadrants going around").
 *
 * - One turn is 60 seconds, shared by the hands: 15 seconds each for four pairs, 20 seconds each for three (6 channels: thirds). Four hands a quarter turn apart: 1/2 begins at the top at each minute
 *   (and so at the top of the hour), then 3/4 at the left, 5/6 at the foot and 7/8 at the right: the hands turn
 *   clockwise, so 3/4 follows 1/2 to the top (user, 2026-12-17: "the 78 and 34 need to change places").
 * - Each hand has its colour: 1/2 red, 3/4 green, 5/6 blue, 7/8 orange (user, 2026-12-16, with a picture of a pool's
 *   pace clock: "red green blue and orange instead of all red"). The tokens --eye-hand1…4 are in web-router.css.
 * - Two swim lanes: the odd channel (1, 3, 5, 7) inside, the even channel (2, 4, 6, 8) outside. The left (odd) channel
 *   draws in its hand's colour, the right stays white (user, 2026-12-17).
 * - A trail is gone after 80 percent of the way to the next hand (12 seconds with four hands, 16 seconds with three), so the next pair draws over an empty lane.
 * - The count of hands is the rule of fluxLanes (flux-history.ts): one a pair (three for 6 channels), up to eight; two channels a hand.
 * - A stream with fewer channels has only the hands of its own pairs.
 *
 * Why a separate file: the other eyes draw all channels at one hand (flux-capacitor.ts). Both use flux-history.ts.
 */
import { FluxTrack, fluxTrack, fluxAngle, fluxLanes, fadeTicks, fitText, QUAD_TURN_SECONDS, type FluxFlow } from './flux-history';

/** The part of the way to the next hand after which a trail is gone, and the number of its fade steps. */
const TRAIL = 0.8, FADE_STEPS = 12;
const FULL_TURN = Math.PI * 2;

/**
 * Draws the eye of `flow` (null: an empty dial) into `canvas`, at the time `now` (unix seconds). `over`: it draws over what is
 * there (the dial face of flux-capacitor.ts), with this text in the hub.
 */
export function drawQuadFlux(canvas: HTMLCanvasElement, flow: FluxFlow | null, now = Date.now() / 1000, over: string | null = null): void {
  const context = canvas.getContext('2d');
  if (!context) return;
  const width = canvas.width, centre = width / 2, scale = width / 320;
  if (!width) return; // not laid out yet
  const computedStyle = getComputedStyle(canvas);
  const ink = (name: string, fallback: string) => computedStyle.getPropertyValue(name).trim() || fallback;
  const grid = ink('--eye-grid', 'rgba(255,255,255,0.22)'), right = ink('--eye-ch1', '#fff');
  const hands = ['#ff3b30', '#2fd158', '#4a9eff', '#ff9f1a'].map((fallback, index) => ink(`--eye-hand${index + 1}`, fallback));
  const channelCount = flow ? Math.max(1, flow.channel_count || flow.channels?.length || 1) : 8;
  const many = fluxLanes(Math.max(3, channelCount)), { hands: turns, per } = many;
  const outer = centre - (over === null ? 4 : 13) * scale, inner = (over === null ? 50 : 62) * scale, lane = (outer - inner) / per;
  const at = (angle: number, radius: number): [number, number] => [centre + Math.cos(angle) * radius, centre + Math.sin(angle) * radius];
  if (over === null) context.clearRect(0, 0, width, width);
  // The lanes and the share of each hand.
  context.lineWidth = Math.max(1, scale);
  context.strokeStyle = grid;
  for (let lane = 0; lane <= per; lane++) { context.beginPath(); context.arc(centre, centre, inner + lane * lane, 0, FULL_TURN); context.stroke(); }
  for (let hand = 0; hand < turns; hand++) { const angle = (hand * FULL_TURN) / turns; context.beginPath(); context.moveTo(...at(angle, inner)); context.lineTo(...at(angle, outer)); context.stroke(); }
  if (!flow) return;
  const track = fluxTrack(flow, now);
  const trail = (TRAIL * QUAD_TURN_SECONDS) / turns;
  for (let channel = 0; channel < track.channels; channel++) {
    const base = inner + lane * ((channel % per) + 0.5), reach = lane * 0.5;
    const group = FluxTrack.group(base, QUAD_TURN_SECONDS, 1.5);
    context.strokeStyle = channel % 2 ? right : hands[Math.floor(channel / per) % hands.length];
    context.lineWidth = 2;
    const quarter = -(Math.floor(channel / per) * FULL_TURN) / turns;
    fadeTicks(context, FADE_STEPS, (path) => track.each(channel, now, trail, group, (time, low, high) => {
      const stroke = path((now - time) / trail);
      if (!stroke) return;
      const angle = fluxAngle(time, QUAD_TURN_SECONDS) + quarter;
      stroke.moveTo(...at(angle, base + low * reach));
      stroke.lineTo(...at(angle, base + Math.max(high * reach, low * reach + 0.8)));
    }));
  }
  // The hands, each with the numbers of its pair at its root.
  context.lineCap = 'round';
  context.textAlign = 'center';
  context.textBaseline = 'middle';
  for (let hand = 0; hand < many.used; hand++) {
    const angle = fluxAngle(now, QUAD_TURN_SECONDS) - (hand * FULL_TURN) / turns;
    context.strokeStyle = context.fillStyle = hands[hand % hands.length];
    context.lineWidth = 3 * scale;
    context.beginPath(); context.moveTo(...at(angle, inner)); context.lineTo(...at(angle, outer)); context.stroke();
    const first = hand * per + 1, last = Math.min(track.channels, first + per - 1);
    const pair = last === first ? `${first}` : last < 10 && per === 2 ? `${first}${last}` : `${first}-${last}`;
    // A long label (17-20) is smaller and farther in, so that it is clear of its hand and of the hub text.
    const long = pair.length > 2;
    context.font = `700 ${Math.round((long ? 10 : turns > 4 || over !== null ? 15 : 23) * scale)}px Helvetica, Arial, sans-serif`;
    context.fillText(pair, ...at(angle, inner - (long ? 17 : over === null ? 18 : 12) * scale));
  }
  // The name and the format in the hub.
  (over ?? '').split(' · ').filter(Boolean).slice(0, 2).forEach((line, lineIndex) => {
    context.fillStyle = ink('--eye-label', '#94a3b8');
    context.font = `${lineIndex ? '' : 'bold '}${Math.round(7 * scale)}px monospace`;
    context.fillText(fitText(context, line, 2 * (inner - (turns > 4 ? 31 : 24) * scale)), centre, centre + (lineIndex ? 5 : -5) * scale);
  });
}
