// app/services/copilot/(heroScene)/copilotTextures.js
// Canvas 2D drawing of every surface in the Copilot hero. The five answers are
// drawn on a clear background so the particles can be sampled from their pixels.

import { CARD, PROMPT, TABS } from "./copilotTimeline";

export const DP = 100; // design px per world unit
export const SCALE = 2; // canvas px per design px

const surface = (w, h) => {
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(w * SCALE);
  canvas.height = Math.round(h * SCALE);
  const ctx = canvas.getContext("2d");
  ctx.scale(SCALE, SCALE);
  ctx.textBaseline = "middle";
  return { canvas, ctx };
};

export const createPainter = ({ pal, font }) => {
  const box = (ctx, x, y, w, h, r, fill, stroke) => {
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, r);
    if (fill) {
      ctx.fillStyle = fill;
      ctx.fill();
    }
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }
  };
  const text = (
    ctx,
    value,
    x,
    y,
    { size = 19, weight = 400, colour = pal.white, align = "left" } = {},
  ) => {
    ctx.font = `${weight} ${size}px ${font}`;
    ctx.fillStyle = colour;
    ctx.textAlign = align;
    ctx.fillText(value, x, y);
  };
  const tick = (ctx, x, y, colour) => {
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + 6, y + 6);
    ctx.lineTo(x + 17, y - 7);
    ctx.strokeStyle = colour;
    ctx.lineWidth = 4;
    ctx.stroke();
  };
  const heading = (ctx, title, note) => {
    text(ctx, title, 34, 46, { size: 30, weight: 700 });
    text(ctx, note, 34, 84, { size: 18, colour: pal.soft, weight: 700 });
  };

  const W = CARD.w * DP;
  const H = CARD.h * DP;

  // One drawing per beat, in the same order as REQUESTS
  const answers = [
    // Word: a drafted document
    (ctx) => {
      heading(
        ctx,
        "Proposal for Harbour Cafe",
        "Drafted in your brand template",
      );
      box(ctx, 34, 108, 90, 7, 3, pal.accent);
      [
        ["Scope of work", 150],
        ["Timeline and pricing", 270],
      ].forEach(([title, y]) => {
        text(ctx, title, 34, y, { size: 21, weight: 700 });
        [0.95, 0.86, 0.6].forEach((len, i) =>
          box(ctx, 34, y + 24 + i * 22, (W - 68) * len, 9, 4, pal.muted),
        );
      });
      text(ctx, "Ready for your review", 34, H - 34, {
        size: 18,
        colour: pal.muted,
      });
    },
    // Excel: a chart with its plain-English answer
    (ctx) => {
      heading(
        ctx,
        "Sales are up 18% this quarter",
        "Catering drove most of the growth",
      );
      const base = 362;
      [
        ["Jan", 128, "$42k"],
        ["Feb", 164, "$47k"],
        ["Mar", 216, "$56k"],
      ].forEach(([month, h, value], i) => {
        const x = 80 + i * 165;
        box(ctx, x, base - h, 110, h, 8, i === 2 ? pal.soft : pal.accent);
        text(ctx, value, x + 55, base - h - 18, {
          size: 21,
          weight: 700,
          align: "center",
        });
        text(ctx, month, x + 55, base + 26, {
          colour: pal.muted,
          align: "center",
        });
      });
      box(ctx, 56, base, W - 112, 3, 1, pal.muted);
    },
    // Outlook: thread summary and a draft reply
    (ctx) => {
      heading(ctx, "14 emails, summed up", "Fit-out quote for Ridge Builders");
      [
        "Budget approved at $18,500",
        "Install moved to 12 February",
        "They need a revised quote",
      ].forEach((line, i) => {
        box(ctx, 36, 127 + i * 48, 12, 12, 6, pal.soft);
        text(ctx, line, 66, 133 + i * 48, { size: 22 });
      });
      box(ctx, 34, 290, W - 68, 108, 16, null, pal.soft);
      text(ctx, "Draft reply", 58, 322, {
        size: 18,
        weight: 700,
        colour: pal.soft,
      });
      text(ctx, "Hi Sam, the revised quote is attached.", 58, 362, {
        size: 21,
      });
    },
    // Teams: decisions and who does what
    (ctx) => {
      heading(ctx, "Meeting recap", "Project catch-up, 45 minutes");
      text(ctx, "Decided", 34, 132, { size: 21, weight: 700 });
      text(ctx, "Launch the new intranet in March", 34, 172, { size: 22 });
      box(ctx, 34, 204, W - 68, 2, 1, pal.muted);
      text(ctx, "Actions", 34, 240, { size: 21, weight: 700 });
      [
        ["Dan", "Send the page list"],
        ["Tom", "Book staff training"],
        ["Mei", "Check file permissions"],
      ].forEach(([who, task], i) => {
        const y = 286 + i * 46;
        tick(ctx, 36, y, pal.success);
        text(ctx, who, 70, y, { size: 21, weight: 700 });
        text(ctx, task, 160, y, { size: 21 });
      });
    },
    // Power Platform: a flow built from the request
    (ctx) => {
      heading(ctx, "New enquiry flow", "Built in Power Automate");
      [
        "Web form is submitted",
        "Save it to SharePoint",
        "Tell the sales team in Teams",
      ].forEach((step, i) => {
        const y = 116 + i * 100;
        box(ctx, 70, y, W - 140, 66, 14, null, pal.soft);
        box(ctx, 94, y + 17, 32, 32, 16, pal.accent);
        text(ctx, String(i + 1), 110, y + 34, { weight: 700, align: "center" });
        text(ctx, step, 144, y + 34, { size: 22, weight: 700 });
        if (i < 2) box(ctx, W / 2 - 2, y + 68, 4, 30, 2, pal.soft);
      });
    },
  ];

  return {
    answer(i) {
      const { canvas, ctx } = surface(W, H);
      answers[i](ctx);
      return canvas;
    },

    panel() {
      const { canvas, ctx } = surface(W, H);
      const shade = ctx.createLinearGradient(0, 0, 0, H);
      shade.addColorStop(0, pal.surface);
      shade.addColorStop(1, "transparent");
      box(ctx, 1, 1, W - 2, H - 2, 24, shade, pal.edge);
      return canvas;
    },

    // The request bar, showing the first `chars` letters and a caret
    prompt(value, chars) {
      const w = PROMPT.w * DP;
      const h = PROMPT.h * DP;
      const { canvas, ctx } = surface(w, h);
      box(ctx, 1, 1, w - 2, h - 2, h / 2 - 1, pal.surface, pal.soft);
      // Four-point spark
      ctx.beginPath();
      ctx.moveTo(44, 28);
      [
        [50, 42],
        [64, 46],
        [50, 50],
        [44, 64],
        [38, 50],
        [24, 46],
        [38, 42],
      ].forEach(([x, y]) => ctx.lineTo(x, y));
      ctx.fillStyle = pal.soft;
      ctx.fill();
      const shown = value.slice(0, chars);
      text(ctx, shown || "Ask Copilot", 84, h / 2 + 1, {
        size: 26,
        colour: shown ? pal.white : pal.muted,
      });
      if (shown && chars < value.length)
        box(ctx, 87 + ctx.measureText(shown).width, 30, 3, 32, 1, pal.soft);
      box(ctx, w - 80, 13, 66, 66, 33, pal.accent);
      ctx.beginPath();
      ctx.moveTo(w - 58, 46);
      ctx.lineTo(w - 36, 46);
      ctx.moveTo(w - 46, 35);
      ctx.lineTo(w - 35, 46);
      ctx.lineTo(w - 46, 57);
      ctx.strokeStyle = pal.white;
      ctx.lineWidth = 4;
      ctx.stroke();
      return canvas;
    },

    // An app name pill. Width follows the name
    tab(name, active) {
      const h = TABS.h * DP;
      const measure = surface(1, 1).ctx;
      measure.font = `700 19px ${font}`;
      const w = Math.ceil(measure.measureText(name).width) + 40;
      const { canvas, ctx } = surface(w, h);
      box(
        ctx,
        1,
        1,
        w - 2,
        h - 2,
        h / 2 - 1,
        active ? pal.accent : null,
        active ? pal.soft : pal.edge,
      );
      text(ctx, name, w / 2, h / 2 + 1, {
        weight: 700,
        align: "center",
        colour: active ? pal.white : pal.muted,
      });
      return canvas;
    },

    // Soft round light used behind the card and on the send button
    glow() {
      const { canvas, ctx } = surface(128, 128);
      const light = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
      light.addColorStop(0, pal.accent);
      light.addColorStop(1, "transparent");
      ctx.fillStyle = light;
      ctx.fillRect(0, 0, 128, 128);
      return canvas;
    },
  };
};
