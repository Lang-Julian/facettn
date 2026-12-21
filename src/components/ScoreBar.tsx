// One score as a bar, for the detail sections.
//
// Two honesty rules live here rather than with the caller:
// 1. The number never has more resolution than the scale supports (see
//    lib/precision.ts). A four-item scale shows steps of five.
// 2. A population comparison appears only where published norms exist. Inventing
//    one for a scale without norms is exactly the false precision this test avoids.

import { displayValue, precisionNote } from '@/lib/precision';

const BAND_WORD: Record<string, string> = {
  gering: 'gering',
  moderat: 'moderat',
  deutlich: 'deutlich',
  stark: 'stark',
};

export default function ScoreBar({
  scaleId,
  label,
  blurb,
  score,
  band,
  percentile,
  showPercentile = false,
  rawLabel,
  domain = false,
  showPrecision = false,
}: {
  scaleId?: string;
  label: string;
  blurb?: string;
  score: number;
  band?: string;
  percentile?: number;
  showPercentile?: boolean;
  rawLabel?: string;
  domain?: boolean;
  /** Off by default: a section states its rounding once instead of under every bar. */
  showPrecision?: boolean;
}) {
  const shown = scaleId ? displayValue(scaleId, score) : Math.round(score);
  const note = scaleId && showPrecision ? precisionNote(scaleId) : null;
  const pct = percentile !== undefined ? Math.round(percentile) : undefined;

  return (
    <div className={`bar-row${domain ? ' is-domain' : ''}`}>
      <div className="bar-head">
        <span className="bar-name">{label}</span>
        <span className="bar-val">
          <b>{rawLabel ?? shown}</b>
          {band ? BAND_WORD[band] ?? band : null}
        </span>
      </div>
      <div
        className="bar-track"
        role="img"
        aria-label={`${label}: ${rawLabel ?? `${shown} von 100`}${band ? `, ${BAND_WORD[band] ?? band}` : ''}${
          showPercentile && pct !== undefined ? `, höher als etwa ${pct} Prozent der Vergleichsgruppe` : ''
        }`}
      >
        <div className="bar-fill" style={{ width: `${Math.max(1.5, Math.min(100, score))}%` }} />
      </div>
      {blurb ? <p className="bar-note">{blurb}</p> : null}
      {showPercentile && pct !== undefined ? (
        <p className="bar-note">Höher als etwa {pct} % der deutschen Vergleichsstichprobe.</p>
      ) : null}
      {note ? <p className="bar-note">{note}</p> : null}
    </div>
  );
}
