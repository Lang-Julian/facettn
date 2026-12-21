'use client';

// The evaluation. Reads the answers from the URL fragment, scores them in the
// browser and renders the whole report. No server round trip, no gate, no e-mail.
//
// Reading order, built for someone who has just spent twenty minutes on this:
// who you are in one stone and a few sentences, then everything at a glance, then
// what plays together, then the depth for whoever wants it.

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { buildProfile, type Profile } from '@/lib/profile';
import { buildPortrait } from '@/lib/portrait';
import { decodePayload } from '@/lib/share/payload';
import { isLocked } from '@/lib/share/lock';
import { DISCLAIMER_RESULT, PRIVACY_PROMISE, VALIDITY_NOTES } from '@/lib/content/copy';
import { DIMENSIONS, OVERLAPS, RADAR_SCALES, radarValues } from '@/lib/content/dimensions';
import { familyOf } from '@/lib/content/families';
import { SCALES } from '@/lib/seed/scales';
import { PAYLOAD_ORDER_CORE } from '@/lib/seed/items';
import { REFERENCES } from '@/lib/content/references';
import CrisisBanner from './CrisisBanner';
import Crystal from './Crystal';
import DimensionSection from './DimensionSection';
import LockGate from './LockGate';
import ProfileOverview from './ProfileOverview';
import ReportNav, { type NavItem } from './ReportNav';
import ScoreBar from './ScoreBar';
import ShareSection from './ShareSection';

const REPORTED_SCALES = SCALES.filter((s) => s.dimensionGroup !== 'validity' && s.dimensionGroup !== 'wellbeing').length;
const AXIS_FAMILIES = RADAR_SCALES.map((s) => familyOf(s.id));
const AXIS_LABELS = RADAR_SCALES.map((s) => s.gem);

const READABILITY_COPY = {
  klar: 'Stimmige Antworten',
  eingeschraenkt: 'Mit Vorsicht lesen',
  unklar: 'Kaum auswertbar',
} as const;

export default function ResultView() {
  const [fragment, setFragment] = useState<string | null>(null);
  const [payload, setPayload] = useState<string | null>(null);
  const [password, setPassword] = useState<string | undefined>(undefined);
  const [error, setError] = useState<string | null>(null);
  const [open, setOpen] = useState<Set<string>>(new Set());
  const [pendingPrint, setPendingPrint] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const read = () => {
      const hash = window.location.hash.replace(/^#/, '');
      setReady(true);
      if (!hash) {
        setError('In diesem Link steckt kein Ergebnis.');
        setFragment(null);
        setPayload(null);
        return;
      }
      setError(null);
      setFragment(hash);
      // A locked link waits for the gate. Re-reading our own lock (after the share
      // section swapped the address bar) must not throw the reader out again.
      if (isLocked(hash)) {
        setPayload((current) => (current && password ? current : null));
      } else {
        setPayload(hash);
      }
    };
    read();
    window.addEventListener('hashchange', read);
    return () => window.removeEventListener('hashchange', read);
  }, [password]);

  const profile: Profile | null = useMemo(() => {
    if (!payload) return null;
    try {
      const { answers, medianResponseMs } = decodePayload(payload);
      // One synthetic timing per answer: the validity check only needs the median,
      // and the link deliberately carries nothing finer than a coarse bucket.
      const times = medianResponseMs !== null ? Object.keys(answers).map(() => medianResponseMs) : [];
      return buildProfile(answers, times);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Der Link ließ sich nicht lesen.');
      return null;
    }
  }, [payload]);

  const portrait = useMemo(() => (profile ? buildPortrait(profile.scores) : null), [profile]);

  useEffect(() => {
    if (!pendingPrint) return;
    setPendingPrint(false);
    const id = requestAnimationFrame(() => window.print());
    return () => cancelAnimationFrame(id);
  }, [pendingPrint]);

  if (!ready) return <div aria-busy="true" style={{ minHeight: '60vh' }} />;

  if (fragment && isLocked(fragment) && !payload) {
    return (
      <LockGate
        fragment={fragment}
        onUnlocked={(p, pw) => {
          setPassword(pw);
          setPayload(p);
        }}
      />
    );
  }

  if (error || !profile || !portrait || !payload) {
    return (
      <div className="lock-gate enter">
        <span className="kicker">Kein Ergebnis</span>
        <h1>Dieser Link lässt sich nicht öffnen.</h1>
        <p className="muted">
          {error ?? 'Der Link scheint unvollständig zu sein.'} Weil nichts gespeichert wird, lässt sich ein verlorenes
          Ergebnis nicht wiederherstellen. Dafür weiß auch niemand sonst davon.
        </p>
        <Link className="btn" href="/test" style={{ marginTop: 12 }}>
          Test starten
        </Link>
      </div>
    );
  }

  const { scores, percentiles, bands, validity, readability, archetype, patterns, wellbeing } = profile;
  const unclear = readability === 'unklar';
  const values = radarValues(scores);
  const validityMessages = (Object.keys(VALIDITY_NOTES) as (keyof typeof VALIDITY_NOTES)[])
    .filter((k) => validity[k])
    .map((k) => VALIDITY_NOTES[k]);

  const nav: NavItem[] = [
    { id: 'kurz', label: 'Kurz gesagt' },
    { id: 'ueberblick', label: 'Auf einen Blick' },
    ...(!unclear && patterns.length > 0 ? [{ id: 'zusammenspiel', label: 'Zusammenspiel' }] : []),
    { id: 'details', label: 'Im Detail' },
    ...(wellbeing ? [{ id: 'wohlbefinden', label: 'Wohlbefinden' }] : []),
    { id: 'behalten', label: 'Behalten & teilen' },
    { id: 'methode', label: 'Methode' },
  ];
  let no = 0;
  const num = () => String(++no).padStart(2, '0');

  const allOpen = DIMENSIONS.every((d) => open.has(d.key));
  const setSection = (key: string, isOpen: boolean) =>
    setOpen((prev) => {
      const next = new Set(prev);
      if (isOpen) next.add(key);
      else next.delete(key);
      return next;
    });

  return (
    <div className="report">
      <ReportNav items={nav} />

      <article className="report-main">
        {profile.crisis ? <CrisisBanner /> : null}

        <section id="kurz" aria-labelledby="kurz-title">
          {unclear ? (
            <div className="unclear enter">
              <span className="kicker">Dein Ergebnis</span>
              <h1 id="kurz-title">Diesmal ergibt sich kein klares Bild.</h1>
              {validityMessages.map((m) => (
                <p key={m.slice(0, 24)}>{m}</p>
              ))}
              <p>
                Ein Archetyp und eine Zusammenfassung wären hier mehr Zufall als Aussage. Darum fehlen sie. Die Werte
                stehen unten trotzdem, nimm sie nur nicht zu ernst.
              </p>
              <Link className="btn" href="/test">
                Noch einmal in Ruhe
              </Link>
            </div>
          ) : (
            <>
              <div className="report-hero enter">
                <div>
                  <span className="kicker">Dein Archetyp</span>
                  <h1 id="kurz-title">{archetype.nameDe}</h1>
                  <div className="en">{archetype.nameEn}</div>
                  <p className="hook">{archetype.descriptionDe}</p>
                  <div className="report-meta">
                    <span className={`readability is-${readability}`}>
                      <i aria-hidden /> {READABILITY_COPY[readability]}
                    </span>
                    <span>{PAYLOAD_ORDER_CORE.length} Aussagen</span>
                    <span>{REPORTED_SCALES} Skalen</span>
                    <span>im Browser berechnet</span>
                  </div>
                </div>
                <div className="report-hero-art">
                  <Crystal
                    values={values}
                    families={AXIS_FAMILIES}
                    labels={AXIS_LABELS}
                    title={`Dein Facettenbild: ${RADAR_SCALES.map((s, i) => `${s.label} ${values[i]}`).join(', ')}`}
                  />
                </div>
              </div>

              {readability === 'eingeschraenkt' ? (
                <div className="callout" role="status">
                  <strong>Zur Einordnung</strong>
                  {validityMessages.map((m) => (
                    <p key={m.slice(0, 24)}>{m}</p>
                  ))}
                </div>
              ) : null}

              <div className="report-section" style={{ paddingTop: 40 }}>
                <h2>
                  <span className="no">{num()}</span>Was dich ausmacht
                </h2>
                {portrait.lines.length > 0 ? (
                  <ul className="portrait">
                    {portrait.lines.map((l) => (
                      <li key={l.scaleId} className={`fam-${l.family}`}>
                        <span>
                          <span className="t">{l.text}</span>
                          <span className="s">
                            {l.label} · {l.pole === 'high' ? 'deutlich über' : 'deutlich unter'} der Mitte
                          </span>
                        </span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="lede">
                    Dein Profil ist bemerkenswert ausgeglichen. Keine Skala liegt weit von der Mitte entfernt. Das heißt
                    nicht „unauffällig“, sondern: Du hast in fast allem Spielraum in beide Richtungen.
                  </p>
                )}
                {portrait.love.length === 2 ? (
                  <p className="portrait-love">
                    In Beziehungen würde dir am meisten fehlen: <b>{portrait.love[0].phrase}</b>, dicht gefolgt von{' '}
                    <b>{portrait.love[1].phrase}</b>.
                  </p>
                ) : null}
                {archetype.strengths.length > 0 ? (
                  <>
                    <h3>Stärken deines Archetyps</h3>
                    <ul className="pill-list">
                      {archetype.strengths.map((s) => (
                        <li key={s}>{s}</li>
                      ))}
                    </ul>
                    <h3>Woran du wachsen kannst</h3>
                    <ul className="tight-list">
                      {archetype.growthAreas.map((g) => (
                        <li key={g}>{g}</li>
                      ))}
                    </ul>
                  </>
                ) : null}
              </div>
            </>
          )}
        </section>

        <section id="ueberblick" className="report-section">
          <h2>
            <span className="no">{num()}</span>Auf einen Blick
          </h2>
          <p className="intro-text">
            Jede Zeile ist eine Skala von 0 bis 100. Kein Wert ist gut oder schlecht. Wo die kleinen Ringe weit
            auseinanderliegen, verbergen sich unter einer Zahl recht verschiedene Seiten von dir. Tippe auf eine Zeile
            für die Details.
          </p>
          <ProfileOverview scores={scores} bands={bands} />
          {unclear ? null : (
            <p className="fine" style={{ marginTop: 18 }}>
              Für die fünf Temperaments-Skalen gibt es deutsche Vergleichswerte, du findest sie im Detail. Die übrigen
              Skalen zeigen deinen Rohwert, ohne Bevölkerungsvergleich.
            </p>
          )}
        </section>

        {!unclear && patterns.length > 0 ? (
          <section id="zusammenspiel" className="report-section">
            <h2>
              <span className="no">{num()}</span>Was zusammenspielt
            </h2>
            <p className="intro-text">
              Diese Beobachtungen entstehen erst aus der Kombination mehrerer Skalen. Genau das kann eine Liste von
              Einzelwerten nicht zeigen.
            </p>
            <div className="patterns">
              {patterns.map((p, i) => (
                <article className="pattern" key={p.id}>
                  <span className="no">MUSTER {String(i + 1).padStart(2, '0')}</span>
                  <h3>{p.title}</h3>
                  <p className="lede">{p.lede}</p>
                  <p className="body">{p.body}</p>
                  <div className="sowhat">
                    <b>Was du damit anfangen kannst</b>
                    {p.soWhat}
                  </div>
                </article>
              ))}
            </div>
          </section>
        ) : null}

        <section id="details" className="report-section">
          <h2>
            <span className="no">{num()}</span>Im Detail
          </h2>
          <p className="intro-text">
            Unter jeder Skala stehen ihre Facetten, dazu was sie bedeutet, was sie nicht bedeutet und was im Alltag hilft.
          </p>
          <div className="report-tools no-print">
            <button
              className="tool-btn"
              onClick={() => setOpen(allOpen ? new Set() : new Set(DIMENSIONS.map((d) => d.key)))}
              aria-expanded={allOpen}
            >
              {allOpen ? 'Alle zuklappen' : 'Alle aufklappen'}
            </button>
            <button
              className="tool-btn"
              onClick={() => {
                setOpen(new Set(DIMENSIONS.map((d) => d.key)));
                setPendingPrint(true);
              }}
            >
              Als PDF sichern
            </button>
          </div>
          <div className="dims" style={{ marginTop: 18 }}>
            {DIMENSIONS.map((dim) => (
              <DimensionSection
                key={dim.key}
                dim={dim}
                scores={scores}
                bands={bands}
                percentiles={percentiles}
                open={open.has(dim.key)}
                onToggle={(o) => setSection(dim.key, o)}
              />
            ))}
          </div>
        </section>

        {wellbeing ? (
          <section id="wohlbefinden" className="report-section">
            <h2>
              <span className="no">{num()}</span>Wohlbefinden
            </h2>
            <p className="intro-text">
              Diese zwei Werte beschreiben die letzten zwei Wochen. Eine Momentaufnahme, keine Eigenschaft. In einem
              geteilten Link stehen sie nie.
            </p>
            <div className="bars">
              <ScoreBar label="Stimmung (PHQ-9)" score={(wellbeing.phq9Sum / 27) * 100} rawLabel={`${wellbeing.phq9Sum} von 27`} />
              <ScoreBar label="Anspannung (GAD-7)" score={(wellbeing.gad7Sum / 21) * 100} rawLabel={`${wellbeing.gad7Sum} von 21`} />
            </div>
            <p className="inset-note">
              Beide Fragebögen sind in der Forschung etabliert, hier aber ausdrücklich kein Screening. Wenn dich die Werte
              beunruhigen oder es dir seit Wochen schlecht geht, ist ein Gespräch in der Hausarztpraxis oder einer
              psychotherapeutischen Sprechstunde ein guter nächster Schritt.
            </p>
          </section>
        ) : null}

        <section id="behalten" className="report-section">
          <h2>
            <span className="no">{num()}</span>Behalten & teilen
          </h2>
          <ShareSection
            payload={payload}
            hasWellbeing={!!wellbeing}
            archetype={unclear ? null : archetype}
            crystal={{ values, families: AXIS_FAMILIES }}
            initialPassword={password}
          />
          <div className="card" style={{ marginTop: 22 }}>
            <h3 style={{ marginTop: 0 }}>{PRIVACY_PROMISE.headline}</h3>
            <ul className="check-list">
              {PRIVACY_PROMISE.points.map((p) => (
                <li key={p.slice(0, 24)}>{p}</li>
              ))}
            </ul>
            <p className="fine" style={{ marginTop: 14 }}>
              <Link href="/transparenz">So funktioniert das technisch</Link>
            </p>
          </div>
        </section>

        <section id="methode" className="report-section">
          <h2>
            <span className="no">{num()}</span>Methode
          </h2>
          <p className="intro-text">
            Jede Aussage zählt mit einem festen Gewicht auf eine oder mehrere Skalen. Die Rohwerte werden auf 0 bis 100
            umgerechnet. Einen Vergleich mit der Bevölkerung gibt es nur dort, wo veröffentlichte deutsche Normwerte
            existieren. Die Gewichte sind theoriegeleitete Startwerte und noch nicht an echten Daten geeicht, die eigenen
            Aussagen sind noch nicht validiert. Beides steht offen im Quellcode.
          </p>
          <details className="method">
            <summary>Warum sich Skalen überlappen</summary>
            {OVERLAPS.map((o) => (
              <div key={o.title}>
                <h3>{o.title}</h3>
                <p>{o.text}</p>
              </div>
            ))}
          </details>
          <details className="method">
            <summary>Quellen ({REFERENCES.length})</summary>
            <ol className="ref-list">
              {REFERENCES.map((r) => (
                <li key={r.id}>
                  <span className="ref-cite">
                    {r.authors} ({r.year}). <em>{r.title}</em>. {r.source}.
                    {r.doi ? (
                      <>
                        {' '}
                        <a href={`https://doi.org/${r.doi}`} rel="noopener noreferrer" target="_blank">
                          doi:{r.doi}
                        </a>
                      </>
                    ) : null}
                  </span>
                  <span className="ref-use">{r.usedFor}</span>
                </li>
              ))}
            </ol>
          </details>
          <p className="fine" style={{ marginTop: 28 }}>
            {DISCLAIMER_RESULT}
          </p>
        </section>
      </article>
    </div>
  );
}
