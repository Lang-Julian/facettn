// Geometry of the "Facettenbild", the cut-gem drawing that stands for a profile.
//
// It is the same ten axes as the overview, drawn as a gemstone instead of a radar:
// every axis pushes one point of the outline outwards, and the stone is cut into
// facets between those points. Two people never get the same stone, and the shape
// reads at a glance (a long point is a pronounced trait) without pretending to be a
// precise chart. The precise view is the overview right below it on the page.
//
// Pure geometry, no rendering: the SVG component and the canvas share image both
// draw from this, so the stone on the page and the stone in the image match.

export interface Pt {
  x: number;
  y: number;
}

export interface Facet {
  points: Pt[];
  /** Index of the axis whose colour the facet carries. */
  axis: number;
  /** 0 (in shadow) to 1 (facing the light), from the facet's orientation. */
  light: number;
  kind: 'crown' | 'girdle';
}

export interface CrystalGeometry {
  outline: Pt[];
  table: Pt[];
  facets: Facet[];
  /** Tip of each axis, for labels. */
  tips: Pt[];
}

/** Share of the radius a score of 0 still gets, so a low axis stays a visible point. */
const BASE = 0.38;
const TABLE = 0.4;
/** Light comes from the upper left, like a lamp above the reader's shoulder. */
const LIGHT_ANGLE = (-135 * Math.PI) / 180;

function polar(cx: number, cy: number, r: number, angle: number): Pt {
  return { x: cx + Math.cos(angle) * r, y: cy + Math.sin(angle) * r };
}

function lightFor(angle: number): number {
  return 0.5 + 0.5 * Math.cos(angle - LIGHT_ANGLE);
}

export function crystalGeometry(values: number[], size: number, padding = 0): CrystalGeometry {
  const n = values.length;
  const c = size / 2;
  const R = size / 2 - padding;
  const step = (Math.PI * 2) / n;
  const angleOf = (i: number) => step * i - Math.PI / 2;

  const radii = values.map((v) => R * (BASE + (1 - BASE) * Math.max(0, Math.min(100, v)) / 100));
  const outline = radii.map((r, i) => polar(c, c, r, angleOf(i)));
  // The table sits between the axes, at a share of the shorter neighbour, which
  // keeps every table corner inside the outline even when the stone is spiky.
  const table = radii.map((r, i) =>
    polar(c, c, TABLE * Math.min(r, radii[(i + 1) % n]), angleOf(i) + step / 2),
  );

  const facets: Facet[] = [];
  for (let i = 0; i < n; i++) {
    const next = (i + 1) % n;
    const prev = (i - 1 + n) % n;
    facets.push({
      points: [table[prev], outline[i], table[i]],
      axis: i,
      light: lightFor(angleOf(i)),
      kind: 'crown',
    });
    facets.push({
      points: [outline[i], outline[next], table[i]],
      axis: radii[i] >= radii[next] ? i : next,
      light: lightFor(angleOf(i) + step / 2) * 0.75,
      kind: 'girdle',
    });
  }

  const tips = values.map((_, i) => polar(c, c, R, angleOf(i)));
  return { outline, table, facets, tips };
}

export function pointsAttr(points: Pt[]): string {
  return points.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
}

/** Opacity of a facet's fill: lit facets are richer, shaded ones recede. */
export function facetOpacity(f: Facet): number {
  return f.kind === 'crown' ? 0.5 + 0.45 * f.light : 0.28 + 0.4 * f.light;
}
