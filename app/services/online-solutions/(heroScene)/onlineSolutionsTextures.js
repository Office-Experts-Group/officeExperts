// app/services/online-solutions/(heroScene)/onlineSolutionsTextures.js
// Canvas 2D drawings of every panel. Each is drawn in "design pixels" (100 to
// a world unit) as either the finished screen or its blueprint. All names and
// figures are made up.

export const DP = 100;

// Small drawing kit bound to one canvas. In blueprint mode, filled shapes
// become outlines and words become faint ink.
const kit = (ctx, wire, pal, font) => ({
  box(x, y, w, h, r, fill) {
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, r);
    if (wire) {
      ctx.strokeStyle = pal.wire;
      ctx.lineWidth = 1.5;
      ctx.stroke();
    } else {
      ctx.fillStyle = fill;
      ctx.fill();
    }
  },
  text(value, x, y, size, colour, weight = 700, align = "left") {
    ctx.font = `${weight} ${size}px ${font}`;
    ctx.textAlign = align;
    ctx.textBaseline = "middle";
    ctx.fillStyle = wire ? pal.wireInk : colour;
    ctx.fillText(value, x, y);
  },
  // Window shell with three dots and an address
  browser(w, h, address, body) {
    this.box(0, 0, w, h, 18, body);
    this.box(0, 0, w, 48, [18, 18, 0, 0], pal.ink);
    [22, 42, 62].forEach((x) => this.box(x - 6, 18, 12, 12, 6, pal.dim));
    this.box(90, 10, w - 112, 28, 14, pal.surface);
    this.text(address, 106, 25, 17, pal.soft, 400);
  },
});

// Simple white line art for the three hire tiles
const tileArt = [
  (ctx) => {
    ctx.ellipse(0, 0, 46, 9, -0.12, 0, Math.PI * 2);
    ctx.moveTo(-26, -14);
    ctx.lineTo(26, 12);
  },
  (ctx) => {
    ctx.moveTo(-34, 14);
    ctx.lineTo(0, -15);
    ctx.lineTo(34, 14);
    ctx.closePath();
    ctx.moveTo(0, -15);
    ctx.lineTo(0, 14);
  },
  (ctx) => {
    ctx.arc(-24, 4, 12, 0, Math.PI * 2);
    ctx.moveTo(36, 4);
    ctx.arc(24, 4, 12, 0, Math.PI * 2);
    ctx.moveTo(-24, 4);
    ctx.lineTo(-6, -10);
    ctx.lineTo(14, -10);
    ctx.lineTo(24, 4);
    ctx.lineTo(2, 4);
    ctx.lineTo(-6, -10);
  },
];

const website = (k, pal, ctx) => {
  k.browser(640, 420, "harbouroutdoor.com.au", pal.white);
  k.text("Harbour Outdoor Co", 28, 80, 24, pal.ink);
  k.text("Shop   Bookings   Contact", 612, 80, 18, pal.body, 700, "right");
  k.box(28, 104, 584, 150, 14, pal.accentDark);
  k.text("Gear hire for every weekend", 52, 148, 32, pal.white);
  k.text("Book online and collect in store", 52, 186, 20, pal.soft, 400);
  k.box(52, 208, 140, 32, 4, pal.white);
  k.text("Book now", 122, 225, 18, pal.accent, 700, "center");
  [
    ["Kayaks", "$65 a day"],
    ["Tents", "$40 a day"],
    ["Bikes", "$55 a day"],
  ].forEach(([name, price], i) => {
    const x = 28 + i * 198;
    k.box(x, 274, 188, 124, 14, pal.panel);
    k.box(x + 16, 290, 156, 46, 8, pal.accent);
    ctx.save();
    ctx.translate(x + 94, 313);
    ctx.beginPath();
    tileArt[i](ctx);
    ctx.strokeStyle = pal.soft;
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.restore();
    k.text(name, x + 16, 358, 21, pal.ink);
    k.text(price, x + 16, 383, 18, pal.body, 400);
  });
};

const portal = (k, pal) => {
  k.browser(640, 420, "portal.harbouroutdoor.com.au", pal.panel);
  k.box(0, 48, 160, 372, [0, 0, 0, 18], pal.ink);
  ["Overview", "Bookings", "Invoices", "Documents"].forEach((item, i) => {
    if (i === 2) k.box(12, 82 + i * 46, 136, 36, 8, pal.accent);
    k.text(item, 26, 100 + i * 46, 19, i === 2 ? pal.white : pal.soft);
  });
  k.text("Welcome back, Dan", 184, 86, 26, pal.ink);
  [
    ["Upcoming bookings", "3"],
    ["Amount due", "$480.00"],
  ].forEach(([name, value], i) => {
    const x = 184 + i * 220;
    k.box(x, 110, 208, 90, 14, pal.white);
    k.text(name, x + 16, 135, 17, pal.body, 400);
    k.text(value, x + 16, 172, 32, pal.accent);
  });
  [
    ["INV-1042  Kayak hire", "Due"],
    ["INV-1031  Tent hire", "Paid"],
    ["INV-1019  Bike hire", "Paid"],
  ].forEach(([name, state], i) => {
    const y = 216 + i * 62;
    k.box(184, y, 428, 52, 10, pal.white);
    k.text(name, 202, y + 27, 19, pal.ink, 400);
    k.box(530, y + 11, 66, 30, 15, state === "Paid" ? pal.success : pal.accent);
    k.text(state, 563, y + 27, 17, pal.white, 700, "center");
  });
};

// The JavaScript behind the Pay button
const api = (k, pal) => {
  k.browser(640, 420, "api/payments.js", pal.surface);
  const lines = [
    ["// Take the payment, then update everything", pal.muted],
    ["export async function payInvoice(invoice) {", pal.white],
    ["  const payment = await gateway.charge(invoice);", pal.soft],
    ["  if (!payment.approved) return payment;", pal.soft],
    ["", pal.soft],
    ["  await accounts.markPaid(invoice);", pal.white],
    ["  await crm.logActivity(invoice.customer);", pal.white],
    ["  await email.sendReceipt(invoice);", pal.white],
    ["  return payment;", pal.soft],
    ["}", pal.white],
  ];
  lines.forEach(([line, colour], i) =>
    k.text(line, 24, 82 + i * 34, 23, colour, 400),
  );
};

const database = (k, pal) => {
  k.browser(640, 420, "SQL database", pal.accentDark);
  ["Customer", "Invoice", "Amount", "Status"].forEach((head, i) =>
    k.text(head, 32 + i * 152, 82, 21, pal.soft),
  );
  [
    ["P. Nair", "1042", "$480.00", "Paid"],
    ["T. Walsh", "1041", "$215.00", "Paid"],
    ["M. Chen", "1040", "$130.00", "Sent"],
    ["J. Rossi", "1039", "$620.00", "Paid"],
    ["A. Singh", "1038", "$95.00", "Paid"],
    ["K. Brown", "1037", "$340.00", "Paid"],
  ].forEach((row, r) => {
    k.box(20, 104 + r * 50, 600, 42, 8, r === 0 ? pal.accent : pal.surface);
    row.forEach((cell, i) =>
      k.text(cell, 32 + i * 152, 126 + r * 50, 20, pal.white, 400),
    );
  });
};

const payForm = (k, pal) => {
  k.box(0, 0, 280, 330, 18, pal.white);
  k.text("Pay invoice 1042", 24, 36, 23, pal.ink);
  k.text("$480.00", 24, 78, 40, pal.accent);
  [
    ["Card number", "4242 •••• •••• 4242"],
    ["Expiry and CVC", "08 / 29    •••"],
  ].forEach(([name, value], i) => {
    const y = 114 + i * 72;
    k.text(name, 24, y, 17, pal.body, 400);
    k.box(24, y + 14, 232, 40, 8, pal.panel);
    k.text(value, 36, y + 35, 19, pal.ink, 400);
  });
  k.box(24, 262, 232, 46, 4, pal.accent);
  k.text("Pay now", 140, 286, 21, pal.white, 700, "center");
};

const paid = (k, pal, ctx) => {
  k.box(0, 0, 280, 330, 18, pal.white);
  k.box(92, 52, 96, 96, 48, pal.success);
  ctx.beginPath();
  ctx.moveTo(116, 102);
  ctx.lineTo(133, 118);
  ctx.lineTo(166, 84);
  ctx.strokeStyle = pal.white;
  ctx.lineWidth = 9;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.stroke();
  k.text("Payment received", 140, 194, 25, pal.ink, 700, "center");
  k.text("$480.00", 140, 238, 36, pal.accent, 700, "center");
  k.text("Receipt on its way", 140, 284, 19, pal.body, 400, "center");
};

const chip = (label) => (k, pal) => {
  k.box(0, 0, 240, 56, 28, pal.white);
  k.box(14, 14, 28, 28, 14, pal.success);
  k.text(label, 54, 29, 20, pal.ink);
};

const phone = (k, pal) => {
  k.box(0, 0, 180, 360, 30, pal.ink);
  k.box(8, 8, 164, 344, 24, pal.panel);
  k.box(62, 16, 56, 12, 6, pal.ink);
  k.text("Harbour", 22, 54, 22, pal.ink);
  k.box(22, 74, 136, 78, 12, pal.white);
  k.text("Amount due", 34, 96, 16, pal.body, 400);
  k.text("$0.00", 34, 128, 30, pal.accent);
  [
    ["Kayak hire", "Paid"],
    ["Tent hire", "Paid"],
  ].forEach(([name, state], i) => {
    const y = 166 + i * 62;
    k.box(22, y, 136, 52, 10, pal.white);
    k.text(name, 34, y + 17, 17, pal.ink);
    k.text(state, 34, y + 37, 16, pal.success);
  });
  k.box(22, 296, 136, 40, 4, pal.accent);
  k.text("Book again", 90, 317, 18, pal.white, 700, "center");
};

// [width, height, draw] for every panel
export const PANELS = {
  website: [640, 420, website],
  portal: [640, 420, portal],
  api: [640, 420, api],
  database: [640, 420, database],
  payForm: [280, 330, payForm],
  paid: [280, 330, paid],
  receipt: [240, 56, chip("Receipt emailed")],
  accounts: [240, 56, chip("Accounts updated")],
  crm: [240, 56, chip("CRM updated")],
  phone: [180, 360, phone],
};

// Draws one panel onto a new canvas at `scale` device pixels per design pixel
export const drawPanel = (name, { wire, pal, font, scale }) => {
  const [w, h, draw] = PANELS[name];
  const canvas = document.createElement("canvas");
  canvas.width = w * scale;
  canvas.height = h * scale;
  const ctx = canvas.getContext("2d");
  ctx.scale(scale, scale);
  draw(kit(ctx, wire, pal, font), pal, ctx);
  return canvas;
};
