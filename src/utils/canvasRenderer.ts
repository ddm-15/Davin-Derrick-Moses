import { computeCropRect, type PhotoSource, type PhotoTransform } from "./imageUtils";

export const CANVAS_WIDTH = 1080;
export const CANVAS_HEIGHT = 1350;

export interface BuilderPassData {
  name: string;
  role: string;
  builderTitle: string;
  passId: string;
  photo: PhotoSource | null;
  transform: PhotoTransform;
}

const COLORS = {
  greenTop: "#0a2f21",
  greenBottom: "#0d3a29",
  greenDeep: "#071f16",
  cardTop: "#0d3a29",
  cardBottom: "#123f2c",
  yellow: "#ffc93c",
  yellowSoft: "#ffe89b",
  cream: "#f8efd9",
  creamDim: "#d8ccac",
  pink: "#ff3d81",
  pinkDeep: "#e91e73",
};

let fontsPrimed = false;

export async function ensureFontsReady(): Promise<void> {
  if (typeof document === "undefined" || !("fonts" in document)) return;
  if (!fontsPrimed) {
    const specs = [
      '900 84px "Playfair Display"',
      '800 58px "Playfair Display"',
      '700 22px "JetBrains Mono"',
      '600 24px "JetBrains Mono"',
      '500 20px "JetBrains Mono"',
      '700 22px "JetBrains Mono"',
      '600 26px "Fredoka"',
    ];
    try {
      await Promise.all(specs.map((spec) => document.fonts.load(spec)));
    } catch {
      // best effort — fall back to system fonts if a face fails to load
    }
    fontsPrimed = true;
  }
  try {
    await document.fonts.ready;
  } catch {
    /* noop */
  }
}

function roundRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function drawSpacedText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  opts: { font: string; color: string; align?: "left" | "center" | "right"; letterSpacing?: number },
) {
  const { font, color, align = "center", letterSpacing = 0 } = opts;
  ctx.font = font;
  ctx.fillStyle = color;
  ctx.textBaseline = "alphabetic";

  if (!letterSpacing) {
    ctx.textAlign = align;
    ctx.fillText(text, x, y);
    return;
  }

  const widths = [...text].map((ch) => ctx.measureText(ch).width);
  const totalWidth = widths.reduce((a, b) => a + b, 0) + letterSpacing * (text.length - 1);

  let startX = x;
  if (align === "center") startX = x - totalWidth / 2;
  else if (align === "right") startX = x - totalWidth;

  ctx.textAlign = "left";
  let cursor = startX;
  [...text].forEach((ch, i) => {
    ctx.fillText(ch, cursor, y);
    cursor += widths[i] + letterSpacing;
  });
}

function fitFontSize(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  weight: number,
  family: string,
  startSize: number,
  minSize: number,
): number {
  let size = startSize;
  while (size > minSize) {
    ctx.font = `${weight} ${size}px "${family}"`;
    if (ctx.measureText(text).width <= maxWidth) break;
    size -= 2;
  }
  return size;
}

function strokeDashedRoundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
  dash: number[],
  color: string,
  lineWidth: number,
  opacity = 1,
) {
  ctx.save();
  roundRectPath(ctx, x, y, w, h, r);
  ctx.setLineDash(dash);
  ctx.lineDashOffset = 0;
  ctx.strokeStyle = color;
  ctx.lineWidth = lineWidth;
  ctx.globalAlpha = opacity;
  ctx.stroke();
  ctx.restore();
}

function drawDottedRoundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
  spacing: number,
  dotRadius: number,
  color: string,
  opacity: number,
) {
  const radius = Math.min(r, w / 2, h / 2);
  const perimeter = 2 * (w - 2 * radius) + 2 * (h - 2 * radius) + 2 * Math.PI * radius;
  const count = Math.floor(perimeter / spacing);

  // Build a point-on-perimeter sampler by walking the rounded-rect outline.
  const segments: Array<{ len: number; fn: (t: number) => [number, number] }> = [
    { len: w - 2 * radius, fn: (t) => [x + radius + t, y] }, // top
    { len: (Math.PI * radius) / 2, fn: (t) => arcPoint(x + w - radius, y + radius, radius, -Math.PI / 2, t) },
    { len: h - 2 * radius, fn: (t) => [x + w, y + radius + t] }, // right
    { len: (Math.PI * radius) / 2, fn: (t) => arcPoint(x + w - radius, y + h - radius, radius, 0, t) },
    { len: w - 2 * radius, fn: (t) => [x + w - radius - t, y + h] }, // bottom
    { len: (Math.PI * radius) / 2, fn: (t) => arcPoint(x + radius, y + h - radius, radius, Math.PI / 2, t) },
    { len: h - 2 * radius, fn: (t) => [x, y + h - radius - t] }, // left
    { len: (Math.PI * radius) / 2, fn: (t) => arcPoint(x + radius, y + radius, radius, Math.PI, t) },
  ];

  function arcPoint(cx: number, cy: number, rad: number, startAngle: number, t: number): [number, number] {
    const angle = startAngle + t / rad;
    return [cx + rad * Math.cos(angle), cy + rad * Math.sin(angle)];
  }

  ctx.save();
  ctx.fillStyle = color;
  ctx.globalAlpha = opacity;
  for (let i = 0; i < count; i++) {
    let dist = (i / count) * perimeter;
    for (const seg of segments) {
      if (dist <= seg.len) {
        const [px, py] = seg.fn(dist);
        ctx.beginPath();
        ctx.arc(px, py, dotRadius, 0, Math.PI * 2);
        ctx.fill();
        break;
      }
      dist -= seg.len;
    }
  }
  ctx.restore();
}

function drawSunBurst(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number, opacity: number) {
  ctx.save();
  ctx.globalAlpha = opacity;
  ctx.strokeStyle = COLORS.cream;
  ctx.lineWidth = 3;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.arc(cx, cy, r * 0.42, 0, Math.PI * 2);
  ctx.stroke();
  const rays = 8;
  for (let i = 0; i < rays; i++) {
    const angle = (i / rays) * Math.PI * 2;
    const inner = r * 0.62;
    const outer = r;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(angle) * inner, cy + Math.sin(angle) * inner);
    ctx.lineTo(cx + Math.cos(angle) * outer, cy + Math.sin(angle) * outer);
    ctx.stroke();
  }
  ctx.restore();
}

function drawLeafAccent(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  rotationDeg: number,
  opacity: number,
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate((rotationDeg * Math.PI) / 180);
  ctx.globalAlpha = opacity;
  ctx.fillStyle = COLORS.cream;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(size * 0.55, -size * 0.1, size, 0);
  ctx.quadraticCurveTo(size * 0.55, size * 0.16, 0, 0);
  ctx.fill();
  ctx.strokeStyle = COLORS.greenDeep;
  ctx.globalAlpha = opacity * 0.5;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(4, 0);
  ctx.lineTo(size - 8, 0);
  ctx.stroke();
  ctx.restore();
}

function drawPalmSilhouette(ctx: CanvasRenderingContext2D, x: number, y: number, scale: number, opacity: number) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.globalAlpha = opacity;
  ctx.fillStyle = COLORS.cream;
  ctx.strokeStyle = COLORS.cream;
  ctx.lineWidth = 6;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(-6, -60, 4, -120);
  ctx.stroke();
  const fronds = [
    [-70, -150, -20, -110],
    [70, -150, 20, -110],
    [-60, -100, -10, -125],
    [60, -100, 10, -125],
    [0, -170, 4, -120],
  ];
  fronds.forEach(([ex, ey, cx, cy]) => {
    ctx.beginPath();
    ctx.moveTo(4, -120);
    ctx.quadraticCurveTo(cx, cy, ex, ey);
    ctx.lineWidth = 8;
    ctx.stroke();
  });
  ctx.restore();
}

function drawBackground(ctx: CanvasRenderingContext2D) {
  const grad = ctx.createLinearGradient(0, 0, 0, CANVAS_HEIGHT);
  grad.addColorStop(0, COLORS.greenTop);
  grad.addColorStop(1, COLORS.greenDeep);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

  const glow = ctx.createRadialGradient(-40, -20, 0, -40, -20, 460);
  glow.addColorStop(0, "rgba(255,201,60,0.16)");
  glow.addColorStop(1, "rgba(255,201,60,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

  ctx.save();
  ctx.fillStyle = COLORS.yellowSoft;
  ctx.globalAlpha = 0.05;
  const spacing = 38;
  for (let gy = 0; gy < CANVAS_HEIGHT; gy += spacing) {
    for (let gx = 0; gx < CANVAS_WIDTH; gx += spacing) {
      ctx.beginPath();
      ctx.arc(gx, gy, 1.6, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();

  drawPalmSilhouette(ctx, CANVAS_WIDTH - 30, CANVAS_HEIGHT + 10, 1.1, 0.1);
  drawSunBurst(ctx, CANVAS_WIDTH - 60, 70, 90, 0.08);
}

function drawHeader(ctx: CanvasRenderingContext2D, contentCenterX: number, top: number, maxWidth: number) {
  const titleSize = fitFontSize(ctx, "HACKER HOUSE", maxWidth, 900, "Playfair Display", 84, 48);
  drawSpacedText(ctx, "HACKER HOUSE", contentCenterX, top + titleSize * 0.78, {
    font: `900 ${titleSize}px "Playfair Display"`,
    color: COLORS.yellow,
    align: "center",
    letterSpacing: titleSize * 0.02,
  });

  const subtitleY = top + titleSize * 0.78 + 44;
  drawSpacedText(ctx, "GOA · 2026 BUILDER PASS", contentCenterX, subtitleY, {
    font: '600 22px "JetBrains Mono"',
    color: COLORS.cream,
    align: "center",
    letterSpacing: 5,
  });

  return subtitleY;
}

function drawPhoto(
  ctx: CanvasRenderingContext2D,
  photo: PhotoSource | null,
  transform: PhotoTransform,
  box: { x: number; y: number; size: number },
) {
  const { x, y, size } = box;
  const radius = 40;
  const borderThickness = 16;

  ctx.save();
  ctx.shadowColor = "rgba(0,0,0,0.4)";
  ctx.shadowBlur = 24;
  ctx.shadowOffsetY = 10;
  roundRectPath(ctx, x - borderThickness, y - borderThickness, size + borderThickness * 2, size + borderThickness * 2, radius + borderThickness);
  ctx.fillStyle = COLORS.yellow;
  ctx.fill();
  ctx.restore();

  ctx.save();
  roundRectPath(ctx, x, y, size, size, radius);
  ctx.clip();
  if (photo) {
    const crop = computeCropRect(photo, size, size, transform);
    ctx.drawImage(photo, crop.sx, crop.sy, crop.sWidth, crop.sHeight, x, y, size, size);
  } else {
    ctx.fillStyle = COLORS.cardBottom;
    ctx.fillRect(x, y, size, size);
    ctx.fillStyle = "rgba(248,239,217,0.35)";
    ctx.font = '600 20px "JetBrains Mono"';
    ctx.textAlign = "center";
    ctx.fillText("YOUR PHOTO", x + size / 2, y + size / 2);
  }
  ctx.restore();

  drawDottedRoundRect(
    ctx,
    x - borderThickness - 22,
    y - borderThickness - 22,
    size + (borderThickness + 22) * 2,
    size + (borderThickness + 22) * 2,
    radius + borderThickness + 22,
    26,
    2.6,
    COLORS.cream,
    0.55,
  );

  const accentCx = x + size - 6;
  const accentCy = y - 6;
  ctx.save();
  ctx.beginPath();
  ctx.arc(accentCx, accentCy, 24, 0, Math.PI * 2);
  ctx.fillStyle = COLORS.yellowSoft;
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = COLORS.greenDeep;
  ctx.globalAlpha = 0.25;
  ctx.stroke();
  ctx.restore();

  drawSunBurst(ctx, x - 10, y - 10, 26, 0.85);
  drawLeafAccent(ctx, x + size + 4, y + size - 30, 46, 18, 0.9);
  drawLeafAccent(ctx, x - 30, y + size + 6, 40, -100, 0.85);
}

function drawBuilderTitlePill(ctx: CanvasRenderingContext2D, text: string, centerX: number, centerY: number) {
  ctx.font = '600 26px "Fredoka"';
  const textWidth = ctx.measureText(text).width;
  const paddingX = 34;
  const pillW = textWidth + paddingX * 2;
  const pillH = 58;
  const x = centerX - pillW / 2;
  const y = centerY - pillH / 2;

  ctx.save();
  ctx.shadowColor = "rgba(0,0,0,0.35)";
  ctx.shadowBlur = 18;
  ctx.shadowOffsetY = 6;
  roundRectPath(ctx, x, y, pillW, pillH, pillH / 2);
  const grad = ctx.createLinearGradient(x, y, x, y + pillH);
  grad.addColorStop(0, COLORS.pink);
  grad.addColorStop(1, COLORS.pinkDeep);
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.restore();

  ctx.save();
  roundRectPath(ctx, x, y, pillW, pillH, pillH / 2);
  ctx.strokeStyle = "rgba(255,255,255,0.35)";
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.restore();

  ctx.fillStyle = "#ffffff";
  ctx.font = '600 26px "Fredoka"';
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(text, centerX, centerY + 2);
  ctx.textBaseline = "alphabetic";
}

export async function renderBuilderPass(ctx: CanvasRenderingContext2D, data: BuilderPassData): Promise<void> {
  await ensureFontsReady();

  ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  drawBackground(ctx);

  const margin = 40;
  const cardX = margin;
  const cardY = margin;
  const cardW = CANVAS_WIDTH - margin * 2;
  const cardH = CANVAS_HEIGHT - margin * 2;
  const cardRadius = 56;

  ctx.save();
  ctx.shadowColor = "rgba(0,0,0,0.5)";
  ctx.shadowBlur = 44;
  ctx.shadowOffsetY = 22;
  roundRectPath(ctx, cardX, cardY, cardW, cardH, cardRadius);
  const cardGrad = ctx.createLinearGradient(0, cardY, 0, cardY + cardH);
  cardGrad.addColorStop(0, COLORS.cardTop);
  cardGrad.addColorStop(1, COLORS.cardBottom);
  ctx.fillStyle = cardGrad;
  ctx.fill();
  ctx.restore();

  const dashInset = 26;
  const bx = cardX + dashInset;
  const by = cardY + dashInset;
  const bw = cardW - dashInset * 2;
  const bh = cardH - dashInset * 2;
  const borderRadius = 40;
  strokeDashedRoundRect(ctx, bx, by, bw, bh, borderRadius, [9, 8], COLORS.yellow, 2.5, 0.9);

  const contentCenterX = CANVAS_WIDTH / 2;
  const contentPad = 40;
  const contentLeft = bx + contentPad;
  const contentRight = bx + bw - contentPad;

  const headerTop = by + contentPad + 16;
  drawHeader(ctx, contentCenterX, headerTop, contentRight - contentLeft);

  const photoSize = 620;
  const photoBox = { x: contentCenterX - photoSize / 2, y: 270, size: photoSize };
  drawPhoto(ctx, data.photo, data.transform, photoBox);

  const name = data.name.trim() || "YOUR NAME";
  const nameMaxWidth = contentRight - contentLeft;
  const nameSize = fitFontSize(ctx, name.toUpperCase(), nameMaxWidth, 800, "Playfair Display", 58, 30);
  const nameY = photoBox.y + photoBox.size + 78;
  drawSpacedText(ctx, name.toUpperCase(), contentCenterX, nameY, {
    font: `800 ${nameSize}px "Playfair Display"`,
    color: COLORS.cream,
    align: "center",
    letterSpacing: 1,
  });

  const roleText = `${data.role.trim() || "Builder"} · Hacker House Goa`;
  const roleY = nameY + 46;
  const roleSize = fitFontSize(ctx, roleText, nameMaxWidth, 500, "JetBrains Mono", 24, 15);
  drawSpacedText(ctx, roleText, contentCenterX, roleY, {
    font: `500 ${roleSize}px "JetBrains Mono"`,
    color: COLORS.yellowSoft,
    align: "center",
    letterSpacing: 0.5,
  });

  const pillCenterY = roleY + 62;
  drawBuilderTitlePill(ctx, data.builderTitle.toUpperCase(), contentCenterX, pillCenterY);

  const footerBaseline = by + bh - contentPad;
  const dividerY = footerBaseline - 42;
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(contentLeft, dividerY);
  ctx.lineTo(contentRight, dividerY);
  ctx.setLineDash([6, 8]);
  ctx.strokeStyle = "rgba(248,239,217,0.25)";
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.restore();

  drawSpacedText(ctx, "GOA, INDIA · 28–31 OCT 2026", contentLeft, footerBaseline, {
    font: '500 19px "JetBrains Mono"',
    color: COLORS.creamDim,
    align: "left",
    letterSpacing: 0.5,
  });

  drawSpacedText(ctx, data.passId, contentRight, footerBaseline, {
    font: '700 21px "JetBrains Mono"',
    color: COLORS.yellow,
    align: "right",
    letterSpacing: 0.5,
  });
}

export function canvasToPngBlob(canvas: HTMLCanvasElement): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(blob);
      else reject(new Error("We couldn't create your pass. Please try again."));
    }, "image/png");
  });
}
