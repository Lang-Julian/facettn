// An idealised stone for an archetype: the axes its definition leans on stand out,
// everything else rests near the middle. Illustration only. A real result never
// looks this clean, and the archetype pages say what a stone is.

import type { ArchetypeDef } from '@/lib/engine/types';
import { RADAR_SCALES } from '@/lib/content/dimensions';

/** Which gem axis a defining scale shows up on, and in which direction. */
const AXIS_OF: Record<string, { axis: string; flip?: boolean }> = {
  big5_E: { axis: 'big5_E' },
  big5_A: { axis: 'big5_A' },
  big5_C: { axis: 'big5_C' },
  big5_N: { axis: 'big5_N' },
  big5_O: { axis: 'big5_O' },
  adhs: { axis: 'adhs' },
  autism: { axis: 'autism' },
  masking: { axis: 'autism' },
  dark_bold: { axis: 'dark' },
  dark_mean: { axis: 'dark' },
  dark_disinh: { axis: 'dark' },
  dark_grand: { axis: 'dark' },
  hsp: { axis: 'hsp' },
  rejection_sens: { axis: 'hsp' },
  emp_aff: { axis: 'big5_A' },
  emp_cog: { axis: 'big5_A' },
  att_secure: { axis: 'att_secure' },
  att_anx: { axis: 'att_secure', flip: true },
  att_avoid: { axis: 'att_secure', flip: true },
  love_momente: { axis: 'big5_E' },
  love_anpacken: { axis: 'big5_C' },
};

const REST = [52, 46, 50, 44, 54, 42, 48, 40, 50, 46];

export function archetypeShape(a: ArchetypeDef): number[] {
  const values = [...REST];
  for (const d of a.dims) {
    const target = AXIS_OF[d.scaleId];
    if (!target) continue;
    const i = RADAR_SCALES.findIndex((s) => s.id === target.axis);
    if (i < 0) continue;
    const low = !!d.invert !== !!target.flip;
    values[i] = low ? 16 : 92;
  }
  return values;
}
