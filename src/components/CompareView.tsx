'use client';

// Comparison without a server and without a consent database: both results arrive
// as links, both are decoded locally, the match is computed in the browser. Consent
// is not a checkbox here. It is the act of handing someone your link.
//
// Either link may be password protected. Each one is unlocked separately, in the
// browser, and neither password leaves the page.

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { buildProfile } from '@/lib/profile';
import { decodePayload, extractPayload } from '@/lib/share/payload';
import { isLocked } from '@/lib/share/lock';
import { buildMatchInsights, type MatchInsights } from '@/lib/match';
import { sitePath } from '@/lib/urls';
import LockGate from './LockGate';
import ResultRadar from './ResultRadar';

export default function CompareView() {
  const [ready, setReady] = useState(false);
  const [ownFragment, setOwnFragment] = useState<string | null>(null);
  const [ownPayload, setOwnPayload] = useState<string | null>(null);
  const [otherInput, setOtherInput] = useState('');
  const [otherLocked, setOtherLocked] = useState<string | null>(null);
  const [otherPayload, setOtherPayload] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const hash = window.location.hash.replace(/^#/, '');
    setReady(true);
    if (!hash) return;
    setOwnFragment(hash);
    if (!isLocked(hash)) setOwnPayload(hash);
  }, []);

  const insights: MatchInsights | null = useMemo(() => {
    if (!ownPayload || !otherPayload) return null;
    try {
      const a = buildProfile(decodePayload(ownPayload).answers);
      const b = buildProfile(decodePayload(otherPayload).answers);
      return buildMatchInsights(a, b);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Der Vergleich hat nicht geklappt.');
      return null;
    }
  }, [ownPayload, otherPayload]);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const extracted = extractPayload(otherInput);
    if (!extracted) {
      setError('Das sieht nicht nach einem Facettn-Link aus. Ein Ergebnis-Link enthält ein #, danach folgt eine lange Zeichenfolge.');
      return;
    }
    if (extracted === ownFragment || extracted === ownPayload) {
      setError('Das ist dein eigener Link. Hier gehört der Link der anderen Person hin.');
      return;
    }
    if (isLocked(extracted)) {
      setOtherLocked(extracted);
      return;
    }
    setOtherPayload(extracted);
  }

  if (!ready) return <div aria-busy="true" style={{ minHeight: '50vh' }} />;

  if (!ownFragment) {
    return (
      <div className="lock-gate enter">
        <span className="kicker">Vergleich</span>
        <h1>Zuerst dein eigenes Ergebnis.</h1>
        <p className="muted">
          Ein Vergleich startet immer von deinem Ergebnis aus. Öffne deinen Link und tippe dort auf „Mit jemandem
          vergleichen“. Noch kein Ergebnis? Dann mach zuerst den Test.
        </p>
        <Link className="btn" href="/test" style={{ marginTop: 12 }}>
          Test starten
        </Link>
      </div>
    );
  }

  if (!ownPayload) {
    return (
      <LockGate
        fragment={ownFragment}
        title="Dein Ergebnis ist geschützt"
        text="Gib dein Passwort ein, um dein eigenes Profil für den Vergleich zu öffnen. Es bleibt in diesem Browser."
        onUnlocked={(p) => setOwnPayload(p)}
      />
    );
  }

  if (!insights) {
    return (
      <div className="compare enter">
        <span className="kicker">Vergleich</span>
        <h1>Zwei Profile, ein Blick.</h1>
        <p className="lede">
          Füge den Link der anderen Person ein. Beide Profile werden in deinem Browser verglichen, die Daten gehen
          nirgendwohin.
        </p>
        <div className="card">
          {otherLocked ? (
            <>
              <p style={{ marginTop: 0 }}>
                <strong>Dieser Link ist mit einem Passwort geschützt.</strong> Die andere Person muss es dir sagen oder
                selbst hier eintippen.
              </p>
              <LockGate compact fragment={otherLocked} onUnlocked={(p) => setOtherPayload(p)} />
              <button
                className="link-quiet"
                style={{ marginTop: 14 }}
                onClick={() => {
                  setOtherLocked(null);
                  setOtherInput('');
                }}
              >
                Anderen Link verwenden
              </button>
            </>
          ) : (
            <form onSubmit={submit}>
              <label htmlFor="other-link">Link der anderen Person</label>
              <input
                id="other-link"
                type="text"
                inputMode="url"
                autoComplete="off"
                spellCheck={false}
                value={otherInput}
                onChange={(e) => setOtherInput(e.target.value)}
                placeholder="…/ergebnis/#v3.43125…"
              />
              {error ? (
                <p role="alert" className="form-error">
                  {error}
                </p>
              ) : null}
              <button className="btn" type="submit" style={{ marginTop: 14 }} disabled={!otherInput.trim()}>
                Vergleichen
              </button>
            </form>
          )}
        </div>
        <p className="fine" style={{ marginTop: 18 }}>
          Eine Einwilligung musst du hier nicht anklicken. Wer seinen Link weitergibt, entscheidet damit selbst. Ohne Link
          kein Vergleich.
        </p>
      </div>
    );
  }

  return (
    <div className="compare enter">
      <span className="kicker">Euer Vergleich</span>
      <div className="match-total">{insights.total} %</div>
      <p className="lede" style={{ marginTop: 0 }}>
        Eine Passungs-Einschätzung, <strong>kein Ähnlichkeitswert.</strong>
      </p>
      <p>
        Nur zwei der fünf Bestandteile vergleichen euch miteinander. Die anderen drei bewerten Eigenschaften, die in der
        Forschung unabhängig von Ähnlichkeit mit zufriedenen Beziehungen zusammenhängen: Gelassenheit, Verträglichkeit und
        wie eure Bindungsmuster zusammenpassen. Darum kann ein sehr ähnliches Paar niedriger liegen als ein ungleiches.
      </p>
      <p className="fine">
        Eine Orientierung, keine Prognose. Die Effekte in der Forschung sind echt, aber klein. Kein Algorithmus ersetzt
        echtes Kennenlernen.
      </p>

      <section className="report-section">
        <h2>Eure Profile übereinander</h2>
        <ResultRadar
          data={insights.overlay.map((o) => ({ axis: o.axis, value: o.a, compare: o.b }))}
          compareLabel="Die andere Person"
        />
      </section>

      <section className="report-section">
        <h2>Woraus sich der Wert zusammensetzt</h2>
        <div className="bars">
          {insights.breakdown.map((b) => (
            <div className="bar-row" key={b.label}>
              <div className="bar-head">
                <span className="bar-name">{b.label}</span>
                <span className="bar-val">
                  <b>{b.value}</b> von 100
                </span>
              </div>
              <div className="bar-track">
                <div className="bar-fill" style={{ width: `${b.value}%` }} />
              </div>
              <p className="bar-note">{b.note}</p>
            </div>
          ))}
        </div>
      </section>

      {insights.sharedStrengths.length > 0 ? (
        <section className="report-section">
          <h2>Was ihr gemeinsam habt</h2>
          <ul className="pill-list">
            {insights.sharedStrengths.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ul>
        </section>
      ) : null}

      {insights.frictions.length > 0 ? (
        <section className="report-section">
          <h2>Wo es reiben kann</h2>
          <div className="patterns">
            {insights.frictions.map((f) => (
              <article className="pattern" key={f.point.slice(0, 24)}>
                <h3 style={{ marginTop: 0 }}>{f.point}</h3>
                <div className="sowhat">
                  <b>Was hilft</b>
                  {f.tip}
                </div>
              </article>
            ))}
          </div>
        </section>
      ) : null}

      <p style={{ textAlign: 'center', marginTop: 40 }}>
        <a className="link-quiet" href={`${sitePath('/ergebnis')}#${ownFragment}`}>
          ← Zurück zu deinem Ergebnis
        </a>
      </p>
    </div>
  );
}
