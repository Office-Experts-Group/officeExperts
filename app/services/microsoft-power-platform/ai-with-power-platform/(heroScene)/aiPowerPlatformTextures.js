// app/services/microsoft-power-platform/ai-with-power-platform/(heroScene)/aiPowerPlatformTextures.js
// Canvas 2D drawing for the few flat things in the island scene: station
// labels (the payroll one with a padlock), the answer cards, the incoming
// invoice, the approval tick and a soft glow. Everything is drawn in design px (dp, 100 dp = 1
// world unit) and scaled up for sharpness. The island itself is real 3D.

// Answer card text comes from the questions in the timeline
import { PROMPTS } from "./aiPowerPlatformTimeline";

export const DP = 100;

// A canvas sized for wDp × hDp at the given scale, drawn in dp
export const makeSurface = (wDp, hDp, scale) => {
  const canvas = document.createElement("canvas");
  canvas.width = Math.ceil(wDp * scale);
  canvas.height = Math.ceil(hDp * scale);
  const ctx = canvas.getContext("2d");
  ctx.setTransform(scale, 0, 0, scale, 0, 0);
  return { canvas, ctx, wDp, hDp };
};

// Stroke glyphs on a 24-unit box (no icon fonts or images)
const GLYPHS = {
  spark:
    "M12 2.5c.8 4.6 2.9 6.7 7.5 7.5-4.6.8-6.7 2.9-7.5 7.5-.8-4.6-2.9-6.7-7.5-7.5 4.6-.8 6.7-2.9 7.5-7.5z M19 16.5c.3 1.6 1 2.3 2.5 2.5-1.5.3-2.2 1-2.5 2.5-.3-1.5-1-2.2-2.5-2.5 1.5-.2 2.2-.9 2.5-2.5z",
  cite: "M10 6.5c-3 1-5 3.6-5 7.5v3.5h5.5V12H6.2 M19.5 6.5c-3 1-5 3.6-5 7.5v3.5H20V12h-4.3",
  lock: "M5.5 11h13v10h-13z M8.5 11V8a3.5 3.5 0 0 1 7 0v3",
  tick: "M5 12.5l4.5 4.5L19 7.5",
};
const paths = {};
const glyphPath = (key) => (paths[key] ??= new Path2D(GLYPHS[key]));
const drawGlyph = (ctx, key, x, y, size, colour, width = 2) => {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size / 24, size / 24);
  ctx.lineWidth = (width * 24) / size;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.strokeStyle = colour;
  ctx.stroke(glyphPath(key));
  ctx.restore();
};

// Rounded rectangle path (arcTo, so it works without ctx.roundRect)
const roundRect = (ctx, x, y, w, h, r) => {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
};

// pal holds [r, g, b, a] arrays read from the --ap-* custom properties
const rgba = ([r, g, b, a = 1], alpha = 1) => `rgba(${r}, ${g}, ${b}, ${a * alpha})`;

export const createPainter = ({ fonts, pal }) => {
  const font = (weight, size) => `${weight} ${size}px ${fonts.family}`;
  const probe = document.createElement("canvas").getContext("2d");
  const measure = (str, weight, size) => {
    probe.font = font(weight, size);
    return probe.measureText(str).width;
  };

  // ── Station label: a quiet dark pill with white text ──
  const label = (text, scale, locked = false) => {
    const size = 17;
    const pad = 13;
    const icon = locked ? 20 : 0;
    const w = Math.ceil(measure(text, 700, size) + pad * 2 + icon);
    const h = 34;
    const s = makeSurface(w + 4, h + 4, scale);
    const { ctx } = s;
    roundRect(ctx, 2, 2, w, h, h / 2);
    ctx.fillStyle = rgba(pal.bg, 0.82);
    ctx.fill();
    ctx.strokeStyle = rgba(pal.white, 0.14);
    ctx.lineWidth = 1;
    ctx.stroke();
    if (locked) drawGlyph(ctx, "lock", 2 + pad - 2, 2 + h / 2 - 8, 16, rgba(pal.white, 0.75), 2);
    ctx.font = font(700, size);
    ctx.fillStyle = rgba(pal.white);
    ctx.textBaseline = "middle";
    ctx.fillText(text, 2 + pad + icon, 2 + h / 2 + 1);
    return s;
  };

  // ── Answer card for question i ──
  // Dark surface, the agent's spark, a bold short answer and its source
  const card = (i, scale) => {
    const { head, source } = PROMPTS[i];
    const headSize = 34;
    const w = Math.ceil(Math.max(measure(head, 700, headSize), measure(source, 700, 18) + 30) + 56);
    const h = 128;
    const s = makeSurface(w + 8, h + 8, scale);
    const { ctx } = s;
    roundRect(ctx, 4, 4, w, h, 20);
    const grad = ctx.createLinearGradient(0, 4, 0, h + 4);
    grad.addColorStop(0, rgba(pal.surface));
    grad.addColorStop(1, rgba(pal.mid));
    ctx.fillStyle = grad;
    ctx.fill();
    ctx.strokeStyle = rgba(pal.white, 0.14);
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.fillStyle = rgba(pal.white, 0.3);
    ctx.fillRect(24, 5, w - 40, 1);

    drawGlyph(ctx, "spark", 28, 18, 20, rgba(pal.accentOnDark), 1.8);
    ctx.textBaseline = "alphabetic";
    ctx.font = font(700, 15);
    ctx.fillStyle = rgba(pal.white, 0.6);
    ctx.fillText("Copilot Studio agent", 56, 34);
    ctx.font = font(700, headSize);
    ctx.fillStyle = rgba(pal.white);
    ctx.fillText(head, 28, 82);
    drawGlyph(ctx, "cite", 28, 94, 18, rgba(pal.accentOnDark), 2.2);
    ctx.font = font(700, 18);
    ctx.fillStyle = rgba(pal.accentOnDark);
    ctx.fillText(source, 54, 110);
    return s;
  };

  // ── Incoming invoice: a small sheet of paper ──
  const invoice = (scale) => {
    const s = makeSurface(100, 132, scale);
    const { ctx } = s;
    roundRect(ctx, 1, 1, 98, 130, 8);
    ctx.fillStyle = rgba(pal.paper);
    ctx.fill();
    ctx.fillStyle = rgba(pal.accent);
    roundRect(ctx, 12, 14, 22, 22, 5);
    ctx.fill();
    ctx.fillStyle = rgba(pal.ink, 0.85);
    ctx.fillRect(40, 16, 46, 6);
    ctx.fillStyle = rgba(pal.muted, 0.5);
    ctx.fillRect(40, 28, 30, 5);
    [52, 66, 80].forEach((y) => {
      ctx.fillRect(12, y, 50, 5);
      ctx.fillRect(70, y, 18, 5);
    });
    ctx.fillStyle = rgba(pal.ink, 0.85);
    ctx.fillRect(52, 104, 36, 9);
    return s;
  };

  // ── Approval tick over the approver ──
  const tick = (scale) => {
    const s = makeSurface(48, 48, scale);
    const { ctx } = s;
    ctx.beginPath();
    ctx.arc(24, 24, 22, 0, Math.PI * 2);
    ctx.fillStyle = rgba(pal.accent);
    ctx.fill();
    drawGlyph(ctx, "tick", 12, 12, 24, rgba(pal.white), 3);
    return s;
  };

  // ── Soft glow for the agent's halo and the question mote ──
  const glow = () => {
    const s = makeSurface(128, 128, 1);
    const { ctx } = s;
    const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, rgba(pal.accentOnDark, 0.9));
    g.addColorStop(0.35, rgba(pal.accentOnDark, 0.35));
    g.addColorStop(1, rgba(pal.accentOnDark, 0));
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 128);
    return s;
  };

  return { label, card, invoice, tick, glow };
};
