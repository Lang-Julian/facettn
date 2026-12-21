// "Auf einen Blick": every reported scale on one line each, grouped by family.
//
// The big dot is the scale, the small rings are its facets on the same line, and
// the thin bar between the outermost facets shows how far they spread. That spread
// is the point of the whole test: a middling domain score with facets far apart
// describes a different person than one with facets bunched in the middle.

import { FAMILIES } from '@/lib/content/families';
import { SCALE_BY_ID } from '@/lib/seed/scales';
import { displayValue } from '@/lib/precision';
import type { BandLabel } from '@/lib/engine/types';

const BAND_WORD: Record<BandLabel, string> = {
  gering: 'gering',
  moderat: 'moderat',
  deutlich: 'deutlich',
  stark: 'stark',
};

const clamp = (v: number) => Math.max(0, Math.min(100, v));
/** Position on the track, inset so a 0 or 100 dot is not cut off at the edge. */
const at = (v: number) => `calc(8px + (100% - 16px) * ${clamp(v) / 100})`;
const span = (from: number, to: number) => `calc((100% - 16px) * ${(clamp(to) - clamp(from)) / 100})`;

export default function ProfileOverview({
  scores,
  bands,
  linkSections = true,
}: {
  scores: Record<string, number>;
  bands: Record<string, BandLabel>;
  linkSections?: boolean;
}) {
  return (
    <div className="overview">
      <div className="ov-legend" aria-hidden>
        <span><i className="k-dot" /> Skala</span>
        <span><i className="k-facet" /> Facetten</span>
        <span><i className="k-range" /> Spannweite der Facetten</span>
      </div>
      {FAMILIES.map((family) => (
        <section key={family.key} className={`ov-family fam-${family.key}`} aria-label={family.title}>
          <h3>{family.title}</h3>
          <div className="ov-scale" aria-hidden>
            <div className="ov-scale-track">
              <span>gering</span>
              <span>moderat</span>
              <span>deutlich</span>
              <span>stark</span>
            </div>
          </div>
          {family.rows.map((row) => {
            const score = scores[row.id] ?? 0;
            const shown = displayValue(row.id, score);
            const band = bands[row.id];
            const facets = (row.facets ?? [])
              .filter((id) => scores[id] !== undefined)
              .map((id) => ({ id, name: SCALE_BY_ID.get(id)?.nameDe ?? id, v: clamp(scores[id]) }));
            const lo = facets.length ? Math.min(...facets.map((f) => f.v)) : null;
            const hi = facets.length ? Math.max(...facets.map((f) => f.v)) : null;
            const label = `${row.label}: ${shown ?? ''} von 100, ${band ? BAND_WORD[band] : ''}${
              facets.length ? `. Facetten: ${facets.map((f) => `${f.name} ${displayValue(f.id, f.v) ?? ''}`).join(', ')}` : ''
            }`;
            const inner = (
              <>
                <div className="ov-head">
                  <span className="ov-name">{row.label}</span>
                  <span className="ov-val">
                    <b>{shown}</b>
                    {band ? BAND_WORD[band] : null}
                  </span>
                </div>
                <div className="ov-track" role="img" aria-label={label}>
                  <span className="mid" style={{ left: at(50) }} />
                  {lo !== null && hi !== null && hi - lo > 2 ? (
                    <span className="range" style={{ left: at(lo), width: span(lo, hi) }} />
                  ) : null}
                  {facets.map((f) => (
                    <span key={f.id} className="facet" style={{ left: at(f.v) }} title={f.name} />
                  ))}
                  <span className="dot" style={{ left: at(score) }} />
                </div>
              </>
            );
            return linkSections ? (
              <a key={row.id} className="ov-row" href={`#dim-${row.section}`}>
                {inner}
              </a>
            ) : (
              <div key={row.id} className="ov-row">
                {inner}
              </div>
            );
          })}
        </section>
      ))}
    </div>
  );
}
