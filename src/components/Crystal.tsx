// The Facettenbild as SVG. Colours come from CSS custom properties (one per
// family), so the stone follows light and dark mode without a prop.

import { crystalGeometry, facetOpacity, pointsAttr } from '@/lib/crystal';
import type { FamilyKey } from '@/lib/content/families';

export interface CrystalProps {
  values: number[];
  families: FamilyKey[];
  /** Axis names drawn around the stone. Omit for small or decorative uses. */
  labels?: string[];
  /** Axes drawn as bare glass, e.g. sections not yet answered in the quiz. */
  muted?: boolean[];
  size?: number;
  title?: string;
  className?: string;
}

export default function Crystal({
  values,
  families,
  labels,
  muted,
  size = 320,
  title,
  className,
}: CrystalProps) {
  // Labels need room outside the stone; the viewBox grows instead of the stone shrinking.
  const pad = labels ? 84 : 4;
  const geo = crystalGeometry(values, size, 0);
  const view = `${-pad} ${-pad} ${size + pad * 2} ${size + pad * 2}`;
  const c = size / 2;

  return (
    <svg
      viewBox={view}
      className={`crystal${className ? ` ${className}` : ''}`}
      role={title ? 'img' : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
    >
      <polygon points={pointsAttr(geo.outline)} className="crystal-shadow" />
      {geo.facets.map((f, i) => {
        const isMuted = muted?.[f.axis];
        return (
          <polygon
            key={i}
            points={pointsAttr(f.points)}
            className={isMuted ? 'crystal-facet is-muted' : `crystal-facet fam-${families[f.axis]}`}
            style={{ fillOpacity: isMuted ? 0.08 + 0.06 * f.light : facetOpacity(f) }}
          />
        );
      })}
      <polygon points={pointsAttr(geo.table)} className="crystal-table" />
      <polygon points={pointsAttr(geo.outline)} className="crystal-outline" />
      {labels
        ? geo.tips.map((t, i) => {
            const dx = t.x - c;
            const dy = t.y - c;
            const len = Math.hypot(dx, dy) || 1;
            const x = t.x + (dx / len) * 14;
            const y = t.y + (dy / len) * 14;
            const anchor = Math.abs(dx) < 8 ? 'middle' : dx > 0 ? 'start' : 'end';
            return (
              <text
                key={labels[i]}
                x={x}
                y={y}
                dy={dy < -size * 0.3 ? -2 : dy > size * 0.3 ? 10 : 4}
                textAnchor={anchor}
                className="crystal-label"
              >
                {labels[i]}
              </text>
            );
          })
        : null}
    </svg>
  );
}
