// Custom SVG radar. Replaces Recharts on the result page: its ResponsiveContainer
// clips axis labels at the left/right extremes on narrow viewports (recharts
// #2301/#2450) and it costs ~90 KB of JS for one chart. Pure SVG scales cleanly via
// viewBox, anchors each label by its angle, and renders server-side.
// Colours come from the theme (.radar classes), so light and dark both work.

export interface RadarDatum {
  axis: string;
  value: number;
  compare?: number;
}

const SIZE = 340;
const CENTER = SIZE / 2;
const RADIUS = 108; // leaves room for labels inside the viewBox
const RINGS = [25, 50, 75, 100];


function point(i: number, n: number, value: number, radius = RADIUS) {
  const angle = (Math.PI * 2 * i) / n - Math.PI / 2;
  const r = (Math.max(0, Math.min(100, value)) / 100) * radius;
  return { x: CENTER + Math.cos(angle) * r, y: CENTER + Math.sin(angle) * r, angle };
}

function polygon(values: number[], radius = RADIUS) {
  return values
    .map((v, i) => {
      const p = point(i, values.length, v, radius);
      return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
    })
    .join(' ');
}

export default function ResultRadar({
  data,
  compareLabel,
  selfLabel = 'Du',
}: {
  data: RadarDatum[];
  compareLabel?: string;
  selfLabel?: string;
}) {
  const n = data.length;
  const values = data.map((d) => d.value);
  const compares = data.map((d) => d.compare ?? 0);
  const hasCompare = !!compareLabel;

  const summary = data
    .map((d) => `${d.axis} ${Math.round(d.value)}${hasCompare ? ` gegenüber ${Math.round(d.compare ?? 0)}` : ''}`)
    .join(', ');

  return (
    <figure className="radar" style={{ margin: '8px 0 0' }}>
      <svg
        viewBox={`0 0 ${SIZE} ${SIZE}`}
        width="100%"
        style={{ display: 'block', maxWidth: 460, margin: '0 auto', overflow: 'visible' }}
        role="img"
        aria-label={`Radarprofil über ${n} Dimensionen: ${summary}. Werte von 0 bis 100.`}
      >
        {RINGS.map((lvl) => (
          <polygon
            key={lvl}
            points={polygon(Array(n).fill(lvl))}
            className="grid"
            strokeWidth={1}
          />
        ))}
        {data.map((_, i) => {
          const p = point(i, n, 100);
          return <line key={i} className="grid" x1={CENTER} y1={CENTER} x2={p.x} y2={p.y} strokeWidth={1} />;
        })}

        {hasCompare ? (
          <polygon
            points={polygon(compares)}
            className="series-b"
            fillOpacity={0.12}
            strokeWidth={2}
            strokeLinejoin="round"
          />
        ) : null}
        <polygon
          points={polygon(values)}
          className="series-a"
          fillOpacity={hasCompare ? 0.12 : 0.15}
          strokeWidth={2}
          strokeLinejoin="round"
        />

        {values.map((v, i) => {
          const p = point(i, n, v);
          return <circle key={i} className="series-a" cx={p.x} cy={p.y} r={2.5} />;
        })}
        {hasCompare
          ? compares.map((v, i) => {
              const p = point(i, n, v);
              return <circle key={i} className="series-b" cx={p.x} cy={p.y} r={2.5} />;
            })
          : null}

        {data.map((d, i) => {
          const p = point(i, n, 100, RADIUS + 14);
          // Anchor by horizontal position so labels grow away from the chart.
          const dx = p.x - CENTER;
          const anchor = Math.abs(dx) < 6 ? 'middle' : dx > 0 ? 'start' : 'end';
          const dy = p.y < CENTER - RADIUS * 0.75 ? -2 : p.y > CENTER + RADIUS * 0.75 ? 10 : 4;
          return (
            <text
              key={d.axis}
              x={p.x}
              y={p.y + dy}
              textAnchor={anchor}
            >
              {d.axis}
            </text>
          );
        })}
      </svg>

      {hasCompare ? (
        <figcaption className="legend">
          <span>
            <i aria-hidden style={{ background: 'var(--f-temperament)' }} />
            {selfLabel}
          </span>
          <span>
            <i aria-hidden style={{ background: 'var(--f-focus)' }} />
            {compareLabel}
          </span>
        </figcaption>
      ) : null}
    </figure>
  );
}
