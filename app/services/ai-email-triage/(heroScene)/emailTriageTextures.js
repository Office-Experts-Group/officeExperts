// app/services/ai-email-triage/(heroScene)/emailTriageTextures.js
// Canvas 2D drawing for every surface in the AI email triage hero. Each function
// returns a canvas sized in world units times SCALE, so the scene can size its
// plane straight from the canvas.

export const SCALE = 190; // texture pixels per world unit

const surface = (w, h) => {
  const canvas = document.createElement("canvas");
  canvas.width = Math.ceil(w * SCALE);
  canvas.height = Math.ceil(h * SCALE);
  const ctx = canvas.getContext("2d");
  ctx.scale(SCALE, SCALE); // draw in world units
  return { canvas, ctx };
};

const box = (ctx, x, y, w, h, r, fill, stroke) => {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 0.014;
    ctx.stroke();
  }
};

// pal holds CSS colour strings, font the site font stack
export const createPainter = ({ pal, font }) => {
  const text = (ctx, value, x, y, size, colour, weight = 400, align = "left") => {
    // Fonts are set at 100x and scaled down, as canvas rounds tiny sizes badly
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(0.01, 0.01);
    ctx.font = `${weight} ${size * 100}px ${font}`;
    ctx.textAlign = align;
    ctx.textBaseline = "middle";
    ctx.fillStyle = colour;
    ctx.fillText(value, 0, 0);
    const width = ctx.measureText(value).width / 100;
    ctx.restore();
    return width;
  };

  // Dark raised panel shared by the trays, signs and plates
  const panel = (ctx, w, h, r) => {
    const shade = ctx.createLinearGradient(0, 0, 0, h);
    shade.addColorStop(0, pal.mid);
    shade.addColorStop(1, pal.surface);
    box(ctx, 0.01, 0.01, w - 0.02, h - 0.02, r, shade, pal.edge);
  };

  // A sealed envelope. mark is the colour of its category stamp
  const envelope = (mark) => {
    const [w, h] = [1.6, 1.02];
    const { canvas, ctx } = surface(w, h);
    box(ctx, 0.02, 0.02, w - 0.04, h - 0.04, 0.08, pal.white, pal.lineStrong);
    ctx.strokeStyle = pal.lineStrong;
    ctx.lineWidth = 0.022;
    ctx.beginPath();
    ctx.moveTo(0.05, 0.07);
    ctx.lineTo(w / 2, 0.58);
    ctx.lineTo(w - 0.05, 0.07);
    ctx.stroke();
    box(ctx, 0.14, h - 0.3, 0.55, 0.07, 0.03, pal.line);
    box(ctx, 0.14, h - 0.18, 0.38, 0.06, 0.03, pal.line);
    ctx.fillStyle = mark;
    ctx.beginPath();
    ctx.arc(w - 0.27, h - 0.24, 0.12, 0, Math.PI * 2);
    ctx.fill();
    return canvas;
  };

  const tray = (lane, colour, w, h) => {
    const { canvas, ctx } = surface(w, h);
    panel(ctx, w, h, 0.18);
    box(ctx, 0.22, 0.26, 0.26, 0.26, 0.08, colour);
    text(ctx, lane.name, 0.64, 0.4, 0.36, pal.white, 700);
    return canvas;
  };

  const action = (value) => {
    const { canvas, ctx } = surface(3.2, 0.44);
    text(ctx, `→ ${value}`, 0, 0.22, 0.28, pal.soft, 700);
    return canvas;
  };

  const count = (value) => {
    const { canvas, ctx } = surface(0.8, 0.52);
    text(ctx, String(value), 0.8, 0.27, 0.44, pal.white, 700, "right");
    return canvas;
  };

  const sign = (unread) => {
    const [w, h] = [2.8, 1.02];
    const { canvas, ctx } = surface(w, h);
    text(ctx, "Shared inbox", w / 2, 0.3, 0.36, pal.white, 700, "center");
    text(ctx, unread ? `${unread} unread` : "Nothing waiting", w / 2, 0.76, 0.27, pal.soft, 700, "center");
    return canvas;
  };

  // The one email that gets read. marks are the phrases the AI picks up, in card units
  const card = (w, h) => {
    const { canvas, ctx } = surface(w, h);
    box(ctx, 0.02, 0.02, w - 0.04, h - 0.04, 0.16, pal.white, pal.lineStrong);
    text(ctx, "From: A client", 0.34, 0.42, 0.24, pal.muted);
    text(ctx, "Our site is down", 0.34, 0.92, 0.42, pal.ink, 700);
    text(ctx, "Nobody can log in since 8 am.", 0.34, 1.48, 0.26, pal.ink);
    text(ctx, "Can someone please help?", 0.34, 1.86, 0.26, pal.ink);
    ctx.font = `700 42px ${font}`;
    const subject = ctx.measureText("Our site is down").width / 100;
    ctx.font = `400 26px ${font}`;
    const body = ctx.measureText("Nobody can log in").width / 100;
    return {
      canvas,
      marks: [
        { x: 0.3, y: 0.92, w: subject + 0.08, h: 0.56 },
        { x: 0.3, y: 1.48, w: body + 0.08, h: 0.38 },
      ],
    };
  };

  const tag = () => {
    const [w, h] = [2.5, 0.56];
    const { canvas, ctx } = surface(w, h);
    box(ctx, 0, 0, w, h, h / 2, pal.error);
    text(ctx, "Outage · Urgent", w / 2, h / 2 + 0.01, 0.28, pal.white, 700, "center");
    return canvas;
  };

  const plate = (value, w, h) => {
    const { canvas, ctx } = surface(w, h);
    panel(ctx, w, h, h / 2);
    text(ctx, value, w / 2, h / 2 + 0.01, 0.23, pal.white, 700, "center");
    return canvas;
  };

  // The wire in-tray the unread mail lands in
  const basket = () => {
    const [w, h] = [3.4, 0.8];
    const { canvas, ctx } = surface(w, h);
    panel(ctx, w, h, 0.14);
    for (let x = 0.3; x < w - 0.2; x += 0.2) box(ctx, x, 0.2, 0.05, 0.22, 0.02, pal.edge);
    text(ctx, "info@ · accounts@", w / 2, 0.61, 0.2, pal.soft, 400, "center");
    return canvas;
  };

  // Soft round light behind the prism
  const glow = () => {
    const { canvas, ctx } = surface(2, 2);
    const light = ctx.createRadialGradient(1, 1, 0, 1, 1, 1);
    light.addColorStop(0, pal.soft);
    light.addColorStop(1, "transparent");
    ctx.fillStyle = light;
    ctx.fillRect(0, 0, 2, 2);
    return canvas;
  };

  return { envelope, tray, action, count, sign, card, tag, plate, basket, glow };
};
