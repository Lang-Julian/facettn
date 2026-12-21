// The personal summary at the top of the result: the few things that set this
// profile apart, in plain sentences.
//
// "Strongest scale vs. weakest scale" compares things that do not share a metric —
// a high attachment-security score and a low ADHD score say nothing about each
// other. What does carry meaning is distance from the middle: the scales where
// this person clearly leans one way. So the portrait picks the most pronounced
// scales, at most one per domain-and-facet family so it does not say the same
// thing twice, and only once they are clearly away from the midpoint.

import { TRAIT_LINES, LOVE_PHRASES } from '@/lib/content/traits';
import { SCALE_BY_ID } from '@/lib/seed/scales';
import { familyOf, type FamilyKey } from '@/lib/content/families';

export interface PortraitLine {
  scaleId: string;
  label: string;
  score: number;
  pole: 'high' | 'low';
  text: string;
  family: FamilyKey;
}

export interface Portrait {
  lines: PortraitLine[];
  /** The two love styles that won most duels, best first. */
  love: { id: string; phrase: string }[];
}

/** A scale has to sit at least this far from 50 to be called pronounced. */
export const MIN_DISTANCE = 17;
const MAX_LINES = 4;

/** Domain a scale rolls up into, or the scale itself — used to avoid repeats. */
function rootOf(id: string): string {
  return SCALE_BY_ID.get(id)?.parent ?? id;
}

export function buildPortrait(scores: Record<string, number>): Portrait {
  const candidates = Object.keys(TRAIT_LINES)
    .filter((id) => scores[id] !== undefined)
    .map((id) => ({ id, score: scores[id], distance: Math.abs(scores[id] - 50) }))
    .filter((c) => c.distance >= MIN_DISTANCE)
    // Facets before domains on ties: they are the more specific statement.
    .sort((a, b) => b.distance - a.distance || Number(!!SCALE_BY_ID.get(b.id)?.parent) - Number(!!SCALE_BY_ID.get(a.id)?.parent));

  const usedRoots = new Set<string>();
  const usedFamilies = new Map<FamilyKey, number>();
  const lines: PortraitLine[] = [];

  for (const c of candidates) {
    if (lines.length >= MAX_LINES) break;
    const root = rootOf(c.id);
    if (usedRoots.has(root)) continue;
    // Variety: no more than two lines from one family, so the summary is not four
    // sentences about the same corner of the profile.
    const fam = familyOf(c.id);
    if ((usedFamilies.get(fam) ?? 0) >= 2) continue;

    usedRoots.add(root);
    usedFamilies.set(fam, (usedFamilies.get(fam) ?? 0) + 1);
    const pole = c.score >= 50 ? 'high' : 'low';
    lines.push({
      scaleId: c.id,
      label: SCALE_BY_ID.get(c.id)?.nameDe ?? c.id,
      score: c.score,
      pole,
      text: TRAIT_LINES[c.id][pole],
      family: fam,
    });
  }

  const love = Object.keys(LOVE_PHRASES)
    .filter((id) => scores[id] !== undefined)
    .sort((a, b) => scores[b] - scores[a])
    .slice(0, 2)
    .map((id) => ({ id, phrase: LOVE_PHRASES[id] }));

  return { lines, love };
}
