'use client';

// The landing page's stone, slowly turning from one sample profile into the next.
// It says "every profile cuts a different stone" without a word. With reduced
// motion it simply shows the first profile and stays still.

import { useEffect, useRef, useState } from 'react';
import Crystal from './Crystal';
import type { FamilyKey } from '@/lib/content/families';

const HOLD_MS = 2600;
const MORPH_MS = 1400;

function ease(t: number) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

export default function CrystalMorph({
  profiles,
  families,
  size = 360,
}: {
  profiles: number[][];
  families: FamilyKey[];
  size?: number;
}) {
  const [values, setValues] = useState(profiles[0]);
  const frame = useRef<number | null>(null);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let index = 0;
    let start = performance.now();
    const tick = (now: number) => {
      const elapsed = now - start;
      if (elapsed > HOLD_MS) {
        const t = Math.min(1, (elapsed - HOLD_MS) / MORPH_MS);
        const from = profiles[index];
        const to = profiles[(index + 1) % profiles.length];
        const k = ease(t);
        setValues(from.map((v, i) => v + (to[i] - v) * k));
        if (t >= 1) {
          index = (index + 1) % profiles.length;
          start = now;
        }
      }
      frame.current = requestAnimationFrame(tick);
    };
    frame.current = requestAnimationFrame(tick);
    return () => {
      if (frame.current !== null) cancelAnimationFrame(frame.current);
    };
  }, [profiles]);

  return <Crystal values={values} families={families} size={size} className="crystal-hero" />;
}
