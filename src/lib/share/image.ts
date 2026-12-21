// The share image: a portrait-format card (1080 × 1350, the size social apps show
// uncropped) with the stone, the archetype and its one-line description.
//
// Drawn on a canvas in the browser and handed to the reader as a file. No server
// renders it and nothing about it is uploaded. It carries no scores, no wellbeing
// data and no link, only what the reader chooses to show by posting it.

import { crystalGeometry, facetOpacity, type Pt } from '@/lib/crystal';
import { FAMILY_HEX, type FamilyKey } from '@/lib/content/families';

export const CARD_W = 1080;
export const CARD_H = 1350;

const PAPER = '#f6f3ed';
const INK = '#1b1a24';
const INK_2 = '#48455a';
const INK_3 = '#66627a';
const SERIF = "'New York', 'Iowan Old Style', 'Palatino Linotype', Palatino, Georgia, serif";
const SANS = "system-ui, -apple-system, 'Segoe UI', Roboto, Arial, sans-serif";

function path(ctx: CanvasRenderingContext2D, pts: Pt[], ox: number, oy: number) {
  ctx.beginPath();
  pts.forEach((p, i) => (i ? ctx.lineTo(ox + p.x, oy + p.y) : ctx.moveTo(ox + p.x, oy + p.y)));
  ctx.closePath();
}

function wrap(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const words = text.split(' ');
  const lines: string[] = [];
  let line = '';
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = w;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines;
}

export function drawShareCard(
  canvas: HTMLCanvasElement,
  opts: { values: number[]; families: FamilyKey[]; name: string; nameEn: string; hook: string; site: string },
) {
  canvas.width = CARD_W;
  canvas.height = CARD_H;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  ctx.fillStyle = PAPER;
  ctx.fillRect(0, 0, CARD_W, CARD_H);

  // Header
  ctx.fillStyle = INK;
  ctx.font = `600 46px ${SERIF}`;
  ctx.textBaseline = 'alphabetic';
  ctx.fillText('Facettn', 84, 130);
  ctx.fillStyle = INK_3;
  ctx.font = `600 22px ${SANS}`;
  ctx.textAlign = 'right';
  ctx.fillText('PERSÖNLICHKEITSPROFIL', CARD_W - 84, 124);
  ctx.textAlign = 'left';

  // Stone
  const size = 560;
  const ox = (CARD_W - size) / 2;
  const oy = 190;
  const geo = crystalGeometry(opts.values, size, 0);

  ctx.save();
  ctx.filter = 'blur(22px)';
  ctx.fillStyle = 'rgba(27, 26, 36, 0.08)';
  path(ctx, geo.outline, ox, oy + 24);
  ctx.fill();
  ctx.restore();

  for (const f of geo.facets) {
    ctx.globalAlpha = facetOpacity(f);
    ctx.fillStyle = FAMILY_HEX[opts.families[f.axis]];
    path(ctx, f.points, ox, oy);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.75)';
  ctx.lineWidth = 1.6;
  ctx.lineJoin = 'round';
  for (const f of geo.facets) {
    path(ctx, f.points, ox, oy);
    ctx.stroke();
  }
  ctx.fillStyle = 'rgba(251, 250, 248, 0.88)';
  path(ctx, geo.table, ox, oy);
  ctx.fill();
  ctx.stroke();
  ctx.strokeStyle = 'rgba(27, 26, 36, 0.16)';
  ctx.lineWidth = 2;
  path(ctx, geo.outline, ox, oy);
  ctx.stroke();

  // Name
  let y = oy + size + 118;
  ctx.textAlign = 'center';
  ctx.fillStyle = INK_3;
  ctx.font = `600 22px ${SANS}`;
  ctx.fillText('MEIN ARCHETYP', CARD_W / 2, y);
  y += 96;
  ctx.fillStyle = INK;
  let nameSize = 92;
  ctx.font = `600 ${nameSize}px ${SERIF}`;
  while (ctx.measureText(opts.name).width > CARD_W - 168 && nameSize > 56) {
    nameSize -= 4;
    ctx.font = `600 ${nameSize}px ${SERIF}`;
  }
  ctx.fillText(opts.name, CARD_W / 2, y);
  y += 52;
  ctx.fillStyle = INK_3;
  ctx.font = `italic 400 30px ${SERIF}`;
  ctx.fillText(opts.nameEn, CARD_W / 2, y);

  // Hook, at most three lines
  y += 64;
  ctx.fillStyle = INK_2;
  ctx.font = `400 31px ${SANS}`;
  const lines = wrap(ctx, opts.hook, CARD_W - 220).slice(0, 3);
  for (const line of lines) {
    ctx.fillText(line, CARD_W / 2, y);
    y += 44;
  }

  // Footer
  ctx.fillStyle = INK_3;
  ctx.font = `500 22px ${SANS}`;
  ctx.fillText(`Ohne Konto, ohne Datenbank · ${opts.site}`, CARD_W / 2, CARD_H - 70);
  ctx.textAlign = 'left';
}

export function canvasToBlob(canvas: HTMLCanvasElement): Promise<Blob | null> {
  return new Promise((resolve) => canvas.toBlob((b) => resolve(b), 'image/png'));
}
