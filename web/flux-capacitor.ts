/*! Copyright (c) 2016 Tony Kuzub, contributor and maintainer (i@like.audio). Licensed under the Apache License, Version 2.0 (http://www.apache.org/licenses/LICENSE-2.0). Ward-Beck Systems is a trademark (Ward-Beck.com - Ward-Beck.ca). */
/**
 * The Audio Flux Capacitor: the radial drawing of an MXL (Media eXchange Layer) ring buffer on a canvas.
 *
 * One turn is 15 seconds by the UTC (Coordinated Universal Time) clock, with 0 at the top: the hand is at the top at the top of the hour, and at :00, :15,
 * :30 and :45 (user, 2026-12-16). flux-history.ts keeps the 15 seconds and gives the angles.
 *
 * Why a separate file: the eye drawing is a job of its own, with its own state (the theme colours).
 * data-stream-view.ts uses it for the big eye, the eye of the MXL face and the input rings.
 */

import { FluxTrack, fluxTrack, fluxAngle, fluxLanes, fadeTicks, fitText, FLUX_TURN_SECONDS } from './flux-history';
import { drawQuadFlux } from './quad-flux';

/** The age in seconds after which the audio is gone: 75 percent of the turn. The audio fades out with age after the hand passes. */
const FADE_SECONDS = 0.75 * FLUX_TURN_SECONDS;
/** The number of fade steps between new audio and gone. */
const FADE_STEPS = 16;

/** Draws the audio flux capacitors. */
export class FluxCapacitor {
  /**
   * Draws the radial view of a real MXL ring buffer. The dial does not turn: second 0 is at the top,
   * clockwise. Only the data and the heads move. One or two channels are concentric bands; more are
   * swim lanes (quad-flux.ts), drawn from the min/max bins of the flow. There are two heads: the buffer write head and the meter read
   * head.
   *
   * Why: the Audio Flux Capacitor shows where the audio is in the ring and where the meters read it.
   * `compact` draws a small eye with no labels. `label` is the flow line in the hub, or the reason for an idle eye.
   */
  draw(
    canvas: HTMLCanvasElement,
    flow: any | null,
    isMcDark = false,
    isMcLight = false,
    isWbsCa = false,
    compact = false,
    label: string
  ): void {
    const context = canvas.getContext('2d');
    if (!context) return;
    const width = canvas.width;
    const height = canvas.height;
    const centreHorizontal = width / 2;
    const centreVertical = height / 2;
    const scale = width / 440;

    // The colours come from the --eye-* tokens of the active theme (css/skins/data-themes.css).
    const theme = this.eyeTheme(canvas);
    // With a dial face, the scale labels are inside the face, so the bands move in a little.
    // The bands are wide: from just outside the hub (flow line + pointer) to just inside the scale labels.
    // The seconds are in the hub, so the bands go out to the bezel.
    const outerRadius = Math.min(width, height) / 2 - (theme.faceMid ? 18 : 15) * scale;
    const innerRadius = (compact ? 56 : 76) * scale;
    const gridColour = theme.grid;
    const writeColour = theme.write;
    const meterColour = theme.meter;
    const channelColours = [theme.firstChannel, theme.secondChannel];

    context.clearRect(0, 0, width, height);

    // 0. The dial face in the active meter skin: a lamp-lit face in a dark bezel.
    if (theme.faceMid) {
      const faceRadius = Math.min(width, height) / 2 - 3 * scale;
      const lightVertical = centreVertical + (theme.faceLightVertical - 0.5) * 2 * faceRadius;
      const face = context.createRadialGradient(centreHorizontal, lightVertical, 0, centreHorizontal, lightVertical, faceRadius * 1.35);
      face.addColorStop(0, theme.faceHighlight);
      face.addColorStop(0.5, theme.faceMid);
      face.addColorStop(1, theme.faceShade);
      context.save();
      context.beginPath();
      context.arc(centreHorizontal, centreVertical, faceRadius, 0, Math.PI * 2);
      context.fillStyle = face;
      context.fill();
      context.lineWidth = Math.max(2, 5 * scale);
      context.strokeStyle = theme.bezel;
      context.stroke();
      context.restore();
    }

    const channelCount = flow ? Math.max(1, flow.channel_count || flow.channels?.length || 1) : 2;
    // More than one pair: swim lanes, two channels a hand (the rule of fluxLanes).
    if (flow && fluxLanes(channelCount).hands > 1) {
      drawQuadFlux(canvas, flow, undefined, compact ? '' : label);
      return;
    }
    const bandHeight = (outerRadius - innerRadius) / channelCount;

    // 1. The band outlines and the spokes of the 15 seconds (small eyes: none, only tracks and heads).
    const sampleRate = flow?.sample_rate || 48000;
    const bufferLength = flow?.buffer_length || 10 * sampleRate;
    context.save();
    if (!compact) {
    context.lineWidth = 1;
    context.strokeStyle = gridColour;
    for (let band = 0; band <= channelCount; band++) {
      context.beginPath();
      context.arc(centreHorizontal, centreVertical, innerRadius + band * bandHeight, 0, Math.PI * 2);
      context.stroke();
    }
    for (let second = 0; second < FLUX_TURN_SECONDS; second++) {
      const angle = fluxAngle(second, FLUX_TURN_SECONDS);
      context.beginPath();
      context.moveTo(centreHorizontal + Math.cos(angle) * (innerRadius - 4 * scale), centreVertical + Math.sin(angle) * (innerRadius - 4 * scale));
      context.lineTo(centreHorizontal + Math.cos(angle) * (outerRadius + 6 * scale), centreVertical + Math.sin(angle) * (outerRadius + 6 * scale));
      context.strokeStyle = second === 0 ? theme.zero : theme.spoke;
      context.lineWidth = second === 0 ? 2 : 1;
      context.stroke();
      if (!compact) {
        // The seconds are in the hub, as on a clock face.
        const lr = innerRadius - 14 * scale;
        context.font = second === 0 ? 'bold 11px monospace' : '9px monospace';
        context.fillStyle = second === 0 ? theme.zero : theme.label;
        context.textAlign = 'center';
        context.textBaseline = 'middle';
        context.fillText(`${second}`, centreHorizontal + Math.cos(angle) * lr, centreVertical + Math.sin(angle) * lr);
      }
    }
    }
    context.restore();

    if (!flow) {
      context.save();
      context.fillStyle = theme.label;
      context.font = `${compact ? 9 : 13}px monospace`;
      context.textAlign = 'center';
      context.textBaseline = 'middle';
      // Idle: show the reason from the caller (none for the input rings). The hub stays blank.
      const why = label.split(' · ')[0];
      if (why) context.fillText(compact ? why : why.toUpperCase(), centreHorizontal, centreVertical);
      context.restore();
      return;
    }

    const now = Date.now() / 1000;
    const track = fluxTrack(flow, now);

    // 2. The real min/max bins of each channel, stacked from outer (the first channel) to inner (the last).
    context.save();
    for (let channel = 0; channel < channelCount; channel++) {
      const base = outerRadius - (channel + 0.5) * bandHeight;
      const reach = bandHeight * 0.5;
      context.strokeStyle = channelColours[channel % channelColours.length];
      // Solid (user, 2026-12-13: "the eye should be solid"): each tick is as wide as its share of the circle,
      // so the ticks touch and the band reads as one filled envelope, not a ring of dots.
      const group = FluxTrack.group(base, FLUX_TURN_SECONDS, 1.3);
      context.lineCap = 'butt';
      context.lineWidth = Math.max(1.3, ((Math.PI * 2 * base * 0.025 * group) / FLUX_TURN_SECONDS) * 1.15);
      // The audio fades with age behind the hand and is gone before the hand comes back around.
      fadeTicks(context, FADE_STEPS, (path) => track.each(channel, now, FADE_SECONDS, group, (time, low, high) => {
        const stroke = path((now - time) / FADE_SECONDS);
        if (!stroke) return;
        const angle = fluxAngle(time, FLUX_TURN_SECONDS);
        const innerEnd = base + low * reach, outerEnd = base + Math.max(high * reach, low * reach + 0.6);
        stroke.moveTo(centreHorizontal + Math.cos(angle) * innerEnd, centreVertical + Math.sin(angle) * innerEnd);
        stroke.lineTo(centreHorizontal + Math.cos(angle) * outerEnd, centreVertical + Math.sin(angle) * outerEnd);
      }));
    }
    context.restore();

    // The write hand is the clock. The meter hand is behind it by what the meters lag.
    const writeAngle = fluxAngle(now, FLUX_TURN_SECONDS);
    const meterAngle = fluxAngle(now - ((((flow.write_head - flow.meter_head) % bufferLength) + bufferLength) % bufferLength) / sampleRate, FLUX_TURN_SECONDS);

    // 3. The meter read head: an arm across the bands and a pointer at the centre.
    context.save();
    context.lineCap = 'round';
    context.strokeStyle = meterColour;
    context.lineWidth = compact ? 1.5 : 2.2;
    context.shadowColor = meterColour;
    context.shadowBlur = (compact ? 4 : 10) * theme.glow;
    context.beginPath();
    context.moveTo(centreHorizontal + Math.cos(meterAngle) * (innerRadius - 6 * scale), centreVertical + Math.sin(meterAngle) * (innerRadius - 6 * scale));
    context.lineTo(centreHorizontal + Math.cos(meterAngle) * (outerRadius + 14 * scale), centreVertical + Math.sin(meterAngle) * (outerRadius + 14 * scale));  // A little longer than the write head.
    context.stroke();
    const pointerRadius = compact ? 14 : 28 * scale;
    context.translate(centreHorizontal, centreVertical);
    context.rotate(meterAngle);
    context.beginPath();
    context.moveTo(pointerRadius, 0);
    context.lineTo(-pointerRadius * 0.65, -pointerRadius * 0.65);
    context.lineTo(-pointerRadius * 0.38, 0);
    context.lineTo(-pointerRadius * 0.65, pointerRadius * 0.65);
    context.closePath();
    context.fillStyle = meterColour;
    context.fill();
    if (theme.faceMid) {
      // The needle hub, as on the meter.
      context.beginPath();
      context.arc(0, 0, pointerRadius * 0.32, 0, Math.PI * 2);
      context.fillStyle = theme.bezel;
      context.fill();
    }
    context.restore();

    // 3b. The flow line in the hub, under the pointer: the name, then the format.
    if (!compact && label) {
      const parts = label.split(' · ');
      const lines = [parts[0], parts.slice(1).join(' · ')].filter(Boolean);
      context.save();
      context.fillStyle = theme.label;
      context.textAlign = 'center';
      context.textBaseline = 'middle';
      lines.forEach((line, lineIndex) => {
        // Keep it inside the ring of second numbers in the hub (rInner - 14k).
        const lineOffset = (24 + lineIndex * 12) * scale;
        const half = Math.sqrt(Math.max(0, (innerRadius - 22 * scale) ** 2 - (lineOffset + 5 * scale) ** 2));
        context.font = `${lineIndex === 0 ? 'bold ' : ''}${Math.round(9 * scale)}px monospace`;
        context.fillText(fitText(context, line, half * 2), centreHorizontal, centreVertical + lineOffset);
      });
      context.restore();
    }

    // 4. The buffer write head: an arm with a glowing tip.
    context.save();
    context.lineCap = 'round';
    context.strokeStyle = writeColour;
    context.lineWidth = compact ? 1.8 : 3.2;
    context.shadowColor = writeColour;
    context.shadowBlur = (compact ? 4 : 9) * theme.glow;
    context.beginPath();
    context.moveTo(centreHorizontal + Math.cos(writeAngle) * (innerRadius - 6 * scale), centreVertical + Math.sin(writeAngle) * (innerRadius - 6 * scale));
    context.lineTo(centreHorizontal + Math.cos(writeAngle) * (outerRadius + 6 * scale), centreVertical + Math.sin(writeAngle) * (outerRadius + 6 * scale));
    context.stroke();
    context.beginPath();
    context.arc(centreHorizontal + Math.cos(writeAngle) * (outerRadius + 6 * scale), centreVertical + Math.sin(writeAngle) * (outerRadius + 6 * scale), compact ? 2.5 : 5.2, 0, Math.PI * 2);
    context.fillStyle = theme.tip;
    context.fill();
    context.restore();
  }

  /** The theme colours, by the body class. */
  private eyeThemeCache: { key: string; colours: { [name: string]: any } } | null = null;

  /** Gives the eye colours from the `--eye-*` CSS (Cascading Style Sheets) tokens of the theme. Why: it reads them again only when the theme class changes. */
  private eyeTheme(element: Element): { [name: string]: any } {
    const key = document.body.className;
    if (this.eyeThemeCache && this.eyeThemeCache.key === key) return this.eyeThemeCache.colours;
    const computedStyle = getComputedStyle(element);
    const token = (name: string, fallback: string) => computedStyle.getPropertyValue(name).trim() || fallback;
    const colours = {
      grid: token('--eye-grid', '#0e2338'),
      spoke: token('--eye-spoke', '#112942'),
      zero: token('--eye-zero', '#ef4444'),
      label: token('--eye-label', '#94a3b8'),
      firstChannel: token('--eye-ch1', 'rgba(34,197,94,0.9)'),
      secondChannel: token('--eye-ch2', 'rgba(56,189,248,0.9)'),
      write: token('--eye-write', '#f97316'),
      tip: token('--eye-tip', '#ff2810'),
      meter: token('--eye-meter', '#d946ef'),
      glow: parseFloat(token('--eye-glow', '1')),
      // The meter face (empty = no face, a transparent canvas).
      faceHighlight: token('--eye-face-hi', ''),
      faceMid: token('--eye-face-mid', ''),
      faceShade: token('--eye-face-lo', ''),
      faceLightVertical: parseFloat(token('--eye-face-light-y', '0.38')),
      bezel: token('--eye-bezel', '#0b0c0e'),
    };
    this.eyeThemeCache = { key, colours };
    return colours;
  }
}
