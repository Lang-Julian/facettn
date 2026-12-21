import Link from 'next/link';
import { ARCHETYPES } from '@/lib/seed/archetypes';
import { BLOCK_META } from '@/lib/content/copy';
import { CORE_ITEMS, PAYLOAD_ORDER_CORE } from '@/lib/seed/items';
import { SCALES } from '@/lib/seed/scales';
import { RADAR_SCALES } from '@/lib/content/dimensions';
import { familyOf } from '@/lib/content/families';
import { assignBand } from '@/lib/engine/scoring';
import { archetypeShape } from '@/lib/archetypeShape';
import Crystal from '@/components/Crystal';
import CrystalMorph from '@/components/CrystalMorph';
import ProfileOverview from '@/components/ProfileOverview';

const SECONDS_PER_ITEM = 7;
const ITEM_COUNT = PAYLOAD_ORDER_CORE.length;
const MINUTES = Math.round((ITEM_COUNT * SECONDS_PER_ITEM) / 60);
const SCALE_COUNT = SCALES.filter((s) => s.dimensionGroup !== 'validity' && s.dimensionGroup !== 'wellbeing').length;
const AXIS_FAMILIES = RADAR_SCALES.map((s) => familyOf(s.id));

/** Four made-up profiles the hero stone turns through. None of them is a person. */
const HERO_PROFILES = [
  [72, 58, 45, 66, 88, 74, 62, 38, 70, 55],
  [38, 80, 76, 30, 60, 28, 34, 52, 46, 84],
  [84, 44, 32, 48, 70, 80, 30, 78, 36, 60],
  [30, 66, 58, 72, 82, 46, 84, 26, 88, 40],
];

/** An invented example profile for the preview. Clearly labelled as such on the page. */
const SAMPLE: Record<string, number> = {
  big5_E: 41, e_gesellig: 28, e_durchsetzung: 55, e_energie: 44,
  big5_A: 68, a_mitgefuehl: 80, a_respekt: 72, a_vertrauen: 50,
  big5_C: 57, c_ordnung: 25, c_fleiss: 60, c_verantwortung: 90,
  big5_N: 52, n_angst: 70, n_nieder: 45, n_labil: 35,
  big5_O: 88, o_neugier: 95, o_aesthetik: 75, o_fantasie: 90,
  adhs: 61, adhs_unauf: 70, adhs_hyper: 50,
  autism: 64, au_sozial: 45, au_detail: 90, au_routine: 55, au_sensorik: 75, au_interesse: 95, au_woertlich: 30,
  masking: 48, dark_bold: 30, dark_mean: 10, dark_disinh: 35, dark_grand: 25,
  emp_cog: 55, emp_aff: 80, att_secure: 65, att_anx: 45, att_avoid: 30,
  hsp: 70, rejection_sens: 55, alexithymia: 25, perf_self: 75, perf_social: 40,
};
const SAMPLE_BANDS = Object.fromEntries(Object.entries(SAMPLE).map(([k, v]) => [k, assignBand(v)]));

const BLOCK_SIZE = new Map<number, number>();
for (const item of CORE_ITEMS) BLOCK_SIZE.set(item.block, (BLOCK_SIZE.get(item.block) ?? 0) + 1);

export default function LandingPage() {
  return (
    <main className="wide">
      <section className="hero hero-grid">
        <div>
          <span className="kicker">Persönlichkeitstest mit Facetten</span>
          <h1>
            Ein Test.
            <br />
            <em>Alle</em> Facetten.
          </h1>
          <p className="lede">
            ADHS-Züge, autistische Züge, Big Five, Bindung, Empathie und wie du Zuneigung zeigst. In einem gemeinsamen
            Profil statt in zwölf Schubladen.
          </p>
          <div className="hero-cta">
            <Link href="/test" className="btn">
              Test starten <span className="arrow" aria-hidden>→</span>
            </Link>
          </div>
          <div className="hero-meta">
            <span>{ITEM_COUNT} Aussagen</span>
            <span>rund {MINUTES} Minuten</span>
            <span>Ergebnis sofort, ohne E-Mail</span>
          </div>
        </div>
        <div className="hero-art">
          <CrystalMorph profiles={HERO_PROFILES} families={AXIS_FAMILIES} />
        </div>
      </section>

      <div className="proof">
        <div>
          <b>0</b>
          <span>Konten</span>
        </div>
        <div>
          <b>0</b>
          <span>Cookies und Tracker</span>
        </div>
        <div>
          <b>0</b>
          <span>gespeicherte Antworten</span>
        </div>
        <div>
          <b>{SCALE_COUNT}</b>
          <span>Skalen, alle offen einsehbar</span>
        </div>
      </div>

      <section className="section two-col">
        <div className="section-head">
          <span className="kicker">Was du bekommst</span>
          <h2>Kein Teaser. Die ganze Auswertung.</h2>
          <p>
            Dein Archetyp, die Sätze, die dich ausmachen, jede Skala mit ihren Facetten und die Muster, die erst im
            Zusammenspiel sichtbar werden. Sofort, vollständig und ohne dass du dafür etwas hergibst.
          </p>
          <p>
            Die kleinen Ringe sind der Kern der Idee. Zwei Menschen mit derselben Zahl bei Gewissenhaftigkeit können
            völlig verschieden sein: der eine durchgehend mittel, die andere absolut verlässlich und dabei chaotisch.
          </p>
        </div>
        <div className="preview" aria-label="Ausschnitt aus einem erfundenen Beispielprofil">
          <span className="preview-tag">Beispielprofil</span>
          <div style={{ maxHeight: 560, overflow: 'hidden' }}>
            <ProfileOverview scores={SAMPLE} bands={SAMPLE_BANDS} linkSections={false} />
          </div>
        </div>
      </section>

      <section className="section two-col">
        <div className="section-head">
          <span className="kicker">Wie das ohne Datenbank geht</span>
          <h2>Dein Ergebnis steckt im Link. Und nur dort.</h2>
          <p>
            Ausgewertet wird in deinem Browser. Am Ende stehen deine Antworten in der Adresse, hinter dem #. Diesen Teil
            schicken Browser grundsätzlich an keinen Server. Darum gibt es hier keine Datenbank, die man hacken, verkaufen
            oder vergessen könnte.
          </p>
        </div>
        <div>
          <div className="url-demo" aria-label="Aufbau eines Ergebnis-Links">
            <span className="srv">…/ergebnis/</span>
            <span className="frag">#v3.4315224351…</span>
          </div>
          <div className="url-demo-legend">
            <div>
              <i style={{ background: 'var(--ink-3)' }} />
              <span>
                <strong>Das sieht der Server.</strong> Eine Adresse wie jede andere, für alle gleich.
              </span>
            </div>
            <div>
              <i style={{ background: 'var(--accent)' }} />
              <span>
                <strong>Das bleibt bei dir.</strong> Eine Ziffer pro Aussage, lesbar und nicht verschleiert. Du kannst
                deinen eigenen Link von Hand nachprüfen.
              </span>
            </div>
            <div>
              <i style={{ background: 'var(--f-closeness)' }} />
              <span>
                <strong>Auf Wunsch mit Passwort.</strong> Dann steht im Link nur noch verschlüsselter Text, und ohne
                Passwort sieht niemand etwas.
              </span>
            </div>
          </div>
          <p style={{ marginTop: 22 }}>
            <Link href="/transparenz">Alle Details zur Technik</Link>
          </p>
        </div>
      </section>

      <section className="section two-col">
        <div className="section-head">
          <span className="kicker">So läuft es ab</span>
          <h2>Sechs Abschnitte. Pause jederzeit.</h2>
          <p>
            Eine Aussage pro Bildschirm, ein Tipp pro Antwort. Dein Fortschritt bleibt auf diesem Gerät, auch wenn du
            zwischendurch den Tab schließt.
          </p>
        </div>
        <ol className="blocks">
          {[1, 2, 3, 4, 5, 6].map((b) => {
            const n = BLOCK_SIZE.get(b) ?? 0;
            return (
              <li key={b}>
                <span className="n">{BLOCK_META[b].num}</span>
                <span className="t">{BLOCK_META[b].name}</span>
                <span className="m">
                  {n} · ~{Math.max(1, Math.round((n * SECONDS_PER_ITEM) / 60))} Min.
                </span>
                <span className="d">{BLOCK_META[b].note}</span>
              </li>
            );
          })}
        </ol>
      </section>

      <section className="section">
        <div className="section-head">
          <span className="kicker">Die Archetypen</span>
          <h2>Vierzehn Steine, unendlich viele Schliffe.</h2>
          <p>
            Dein Archetyp ist eine Abkürzung für das, was in deinem Profil am stärksten heraussticht. Die eigentliche
            Auswertung geht weit darüber hinaus.
          </p>
        </div>
        <div className="archetypes">
          {ARCHETYPES.map((a) => (
            <Link key={a.id} href={`/archetyp/${a.id}`}>
              <Crystal values={archetypeShape(a)} families={AXIS_FAMILIES} size={120} />
              <span className="name">{a.nameDe}</span>
              <span className="en">{a.nameEn}</span>
            </Link>
          ))}
        </div>
      </section>

      <section className="section">
        <div className="honest">
          <div>
            <h3>Kein Diagnose-Werkzeug</h3>
            <p>
              Facettn beschreibt Tendenzen. Es erkennt, screent und diagnostiziert nichts. Für echte Klarheit bei echtem
              Leidensdruck braucht es Menschen, keine Website.
            </p>
          </div>
          <div>
            <h3>Ehrlich über den Stand</h3>
            <p>
              Die eigenen Aussagen sind noch nicht an einer großen Stichprobe geprüft. Vergleichswerte gibt es nur dort, wo
              veröffentlichte Normen existieren.
            </p>
          </div>
          <div>
            <h3>Offen bis ins Detail</h3>
            <p>
              Jede Aussage, jedes Gewicht und jede Formel liegt im Quellcode. Kritik daran ist der wertvollste Beitrag.
            </p>
          </div>
        </div>
      </section>

      <section className="closing">
        <span className="kicker">Rund {MINUTES} Minuten</span>
        <h2>Finde heraus, wie dein Stein geschliffen ist.</h2>
        <Link href="/test" className="btn">
          Test starten <span className="arrow" aria-hidden>→</span>
        </Link>
      </section>
    </main>
  );
}
