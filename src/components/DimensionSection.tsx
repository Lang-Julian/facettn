// One dimension in depth: the bars first, then what they mean, strengths before
// caveats, an explicit "what this does not mean", myths, and something to do.
//
// The collapsed row already says where the person stands, so nobody has to open
// fourteen sections to find out.

import type { DimensionContent } from '@/lib/content/dimensions';
import { SECTION_FAMILY } from '@/lib/content/families';
import { LOVE_PHRASES } from '@/lib/content/traits';
import { SCALE_BY_ID } from '@/lib/seed/scales';
import { displayValue, resolutionFor } from '@/lib/precision';
import type { BandLabel } from '@/lib/engine/types';
import ScoreBar from './ScoreBar';

const BAND_WORD: Record<BandLabel, string> = {
  gering: 'gering ausgeprägt',
  moderat: 'moderat ausgeprägt',
  deutlich: 'deutlich ausgeprägt',
  stark: 'stark ausgeprägt',
};

function summaryLine(dim: DimensionContent, scores: Record<string, number>, bands: Record<string, BandLabel>) {
  if (dim.domainId) {
    const band = bands[dim.domainId];
    return `${displayValue(dim.domainId, scores[dim.domainId] ?? 0)} von 100 · ${band ? BAND_WORD[band] : ''}`;
  }
  if (dim.key === 'love') {
    const top = [...dim.scaleIds].sort((a, b) => (scores[b] ?? 0) - (scores[a] ?? 0))[0];
    return `Vorn: ${SCALE_BY_ID.get(top)?.nameDe ?? top}`;
  }
  if (dim.scaleIds.length === 1) {
    const id = dim.scaleIds[0];
    const band = bands[id];
    return `${displayValue(id, scores[id] ?? 0)} von 100 · ${band ? BAND_WORD[band] : ''}`;
  }
  // Groups without a domain: name the most pronounced member.
  const top = [...dim.scaleIds].sort(
    (a, b) => Math.abs((scores[b] ?? 50) - 50) - Math.abs((scores[a] ?? 50) - 50),
  )[0];
  const band = bands[top];
  return `${SCALE_BY_ID.get(top)?.nameDe ?? top} ${band ? `ist ${BAND_WORD[band]}` : ''}`;
}

export default function DimensionSection({
  dim,
  scores,
  bands,
  percentiles,
  open,
  onToggle,
}: {
  dim: DimensionContent;
  scores: Record<string, number>;
  bands: Record<string, BandLabel>;
  percentiles: Record<string, number>;
  open: boolean;
  onToggle: (open: boolean) => void;
}) {
  const family = SECTION_FAMILY[dim.key] ?? 'temperament';
  const domainScore = dim.domainId ? scores[dim.domainId] : undefined;
  const showLowNote = dim.lowNote && domainScore !== undefined && domainScore < 40;
  const coarse = [...(dim.domainId ? [dim.domainId] : []), ...dim.scaleIds].filter(
    (id) => resolutionFor(id) === 'coarse',
  );
  const isLove = dim.key === 'love';
  const loveRanked = isLove ? [...dim.scaleIds].sort((a, b) => (scores[b] ?? 0) - (scores[a] ?? 0)) : [];

  return (
    <details
      className={`dim fam-${family}`}
      id={`dim-${dim.key}`}
      open={open}
      onToggle={(e) => onToggle(e.currentTarget.open)}
    >
      <summary>
        <span className="dt">{dim.title}</span>
        <span className="ds">{summaryLine(dim, scores, bands)}</span>
        <span className="chev" aria-hidden />
      </summary>
      <div className="dim-body">
        <p className="standfirst">{dim.standfirst}</p>

        {isLove ? (
          <ol className="love-rank">
            {loveRanked.map((id) => (
              <li key={id}>
                <span className="n">{SCALE_BY_ID.get(id)?.nameDe}</span>
                <span className="w">{Math.round(((scores[id] ?? 0) / 100) * 5)} von 5 Duellen</span>
                <span className="b">{LOVE_PHRASES[id] ? `${LOVE_PHRASES[id].charAt(0).toUpperCase()}${LOVE_PHRASES[id].slice(1)}.` : SCALE_BY_ID.get(id)?.blurb}</span>
              </li>
            ))}
          </ol>
        ) : (
          <div className="bars">
            {dim.domainId ? (
              <ScoreBar
                scaleId={dim.domainId}
                label={SCALE_BY_ID.get(dim.domainId)?.nameDe ?? dim.title}
                score={scores[dim.domainId] ?? 0}
                band={bands[dim.domainId]}
                percentile={percentiles[dim.domainId]}
                showPercentile={!!SCALE_BY_ID.get(dim.domainId)?.normSource}
                domain
              />
            ) : null}
            {dim.scaleIds.map((id) => (
              <ScoreBar
                key={id}
                scaleId={id}
                label={SCALE_BY_ID.get(id)?.nameDe ?? id}
                blurb={SCALE_BY_ID.get(id)?.blurb}
                score={scores[id] ?? 0}
                band={bands[id]}
              />
            ))}
            {coarse.length > 0 ? (
              <p className="bar-note">
                {dim.domainId ? 'Jede Facette beruht' : coarse.length > 1 ? 'Diese Skalen beruhen' : 'Diese Skala beruht'} auf vier
                bis fünf Aussagen. Darum stehen die Werte in Fünferschritten, genauer gibt es die Messung nicht her.
              </p>
            ) : null}
          </div>
        )}

        <p>{dim.explanation}</p>

        {showLowNote ? (
          <p className="inset-note">
            <strong>Bei niedrigen Werten:</strong> {dim.lowNote}
          </p>
        ) : null}

        {dim.strengths && dim.strengths.length > 0 ? (
          <>
            <h3>Stärken, die hier oft stecken</h3>
            <ul className="pill-list">
              {dim.strengths.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ul>
          </>
        ) : null}

        {dim.means ? (
          <div className="means">
            <div>
              <h4>Das bedeutet</h4>
              <p>{dim.means}</p>
            </div>
            <div>
              <h4>Das bedeutet nicht</h4>
              <p>{dim.meansNot}</p>
            </div>
          </div>
        ) : null}

        {dim.myths && dim.myths.length > 0 ? (
          <>
            <h3>Mythen und was stimmt</h3>
            {dim.myths.map((m) => (
              <div className="myth" key={m.myth.slice(0, 20)}>
                <div className="m">{m.myth}</div>
                <div className="f">{m.fact}</div>
              </div>
            ))}
          </>
        ) : null}

        {dim.tips && dim.tips.length > 0 ? (
          <>
            <h3>Im Alltag</h3>
            <ul className="tight-list">
              {dim.tips.map((t) => (
                <li key={t.slice(0, 20)}>{t}</li>
              ))}
            </ul>
          </>
        ) : null}

        {dim.resources ? (
          <p className="inset-note">
            <strong>Weiterführend:</strong> {dim.resources}
          </p>
        ) : null}
      </div>
    </details>
  );
}
