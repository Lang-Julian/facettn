import type { Metadata } from 'next';
import Link from 'next/link';
import { CONSISTENCY_GROUPS, PAYLOAD_ORDER_CORE } from '@/lib/seed/items';
import { PAYLOAD_VERSION } from '@/lib/share/payload';
import { MIN_PASSWORD_LENGTH } from '@/lib/share/lock';
import { ATTRIBUTIONS } from '@/lib/content/copy';
import { SCALES } from '@/lib/seed/scales';

export const metadata: Metadata = {
  title: 'Transparenz',
  description:
    'Wie Facettn funktioniert: kein Konto, keine Datenbank, keine Cookies. Die Auswertung läuft im Browser, das Ergebnis steckt im Link. Offener Quellcode.',
};

const facetCount = SCALES.filter((s) => s.parent).length;
const scaleCount = SCALES.filter((s) => s.dimensionGroup !== 'validity' && s.dimensionGroup !== 'wellbeing').length;

export default function TransparenzPage() {
  return (
    <main className="doc">
      <header className="doc-hero">
        <span className="kicker">Transparenz</span>
        <h1>Warum dieser Test nichts von dir will.</h1>
        <p className="lede">
          Viele Persönlichkeitstests im Netz sind Formulare zum Adressensammeln, mit etwas Psychologie als Deko. Erst die
          E-Mail, dann das Ergebnis, und die Antworten liegen danach in einer Datenbank, deren Zweck du nicht kennst.
          Facettn ist die Gegenprobe. Es geht auch ohne.
        </p>
      </header>

      <section>
        <h2>Was hier nicht passiert</h2>
        <ul className="check-list">
          <li>
            <strong>Keine E-Mail-Abfrage.</strong> Das ganze Ergebnis erscheint sofort, ohne Gegenleistung.
          </li>
          <li>
            <strong>Kein Konto.</strong> Es gibt nichts anzulegen und nichts zu vergessen.
          </li>
          <li>
            <strong>Keine Datenbank.</strong> Nicht eine leere, sondern gar keine.
          </li>
          <li>
            <strong>Keine Cookies, kein Tracking.</strong> Keine Analyse-Skripte, keine Pixel und deshalb auch kein
            Banner, dem du zustimmen müsstest.
          </li>
          <li>
            <strong>Keine Werbung, kein Weiterverkauf.</strong> Wo keine Daten sind, lässt sich nichts verkaufen.
          </li>
        </ul>
      </section>

      <section>
        <h2>Wie das technisch geht</h2>
        <p>
          Der Trick ist unspektakulär und älter als die meisten Websites: das <strong>URL-Fragment</strong>, also der
          Teil einer Adresse hinter dem <code>#</code>.
        </p>
        <p>
          Browser behandeln diesen Teil anders als den Rest. Sie <strong>schicken ihn nie an den Server</strong>. Er
          steht nicht in der Anfrage, nicht in den Logdateien und nicht im Referer, wenn du weiterklickst. Er existiert
          nur in deinem Browser.
        </p>
        <p>Ein Ergebnis-Link sieht deshalb so aus:</p>
        <pre className="code-block">
          <code>
            facettn.de/ergebnis/<span className="hl">#{PAYLOAD_VERSION}.4315224…</span>
            {'\n'}
            <span className="code-note">└─ bis hierhin sieht der Server</span>
          </code>
        </pre>
        <p>
          Hinter dem <code>#</code> stehen deine Antworten, eine Ziffer pro Aussage in fester Reihenfolge,{' '}
          {PAYLOAD_ORDER_CORE.length} Ziffern für den Hauptteil. Bewusst lesbar und nicht verschleiert. Du kannst deine
          Antworten im Link nachzählen. Einem System, dessen Datenhaltung man von Hand prüfen kann, muss man nicht blind
          vertrauen.
        </p>
        <p>
          Beim Öffnen liest die Seite diese Ziffern, rechnet die Auswertung <strong>in deinem Browser</strong> und zeigt
          sie an. Es gibt keinen Server-Aufruf, weil es nichts zu holen gibt. Ist die Seite einmal geladen, braucht die
          Auswertung nicht einmal mehr eine Internetverbindung.
        </p>
      </section>

      <section>
        <h2>Was das für dich bedeutet</h2>
        <ul className="tight-list">
          <li>
            <strong>Der Link ist dein Ergebnis.</strong> Speichere ihn als Lesezeichen, dann kommst du jederzeit zurück.
            Verlierst du ihn, ist das Ergebnis weg. Auch für uns, denn es hat nie woanders existiert.
          </li>
          <li>
            <strong>Teilen heißt wirklich teilen.</strong> Wer deinen Link hat, sieht dein Profil. Geh damit so um wie mit
            dem Ergebnis selbst.
          </li>
          <li>
            <strong>Das Wohlbefinden bleibt draußen.</strong> Der Link zum Weitergeben enthält die freiwilligen Fragen zu
            Stimmung und Anspannung nie. Dort steht auch die Frage nach Gedanken an den Tod, und die gehört in keinen
            weitergegebenen Link.
          </li>
          <li>
            <strong>Vergleiche laufen lokal.</strong> Fügst du den Link einer anderen Person ein, werden beide Profile in
            deinem Browser verglichen. Auch dabei geht nichts hinaus.
          </li>
        </ul>
      </section>

      <section>
        <h2>Der Link mit Passwort</h2>
        <p>
          Ein lesbarer Link hat eine Kehrseite. Er landet im Verlauf deines Browsers, in synchronisierten Tabs und
          manchmal in Chatverläufen. Wer ihn dort findet, sieht alles. Darum kannst du dein Ergebnis auf Wunsch mit einem
          Passwort schützen.
        </p>
        <ul className="tight-list">
          <li>
            <strong>Verschlüsselt wird auf deinem Gerät.</strong> Aus deinem Passwort wird mit PBKDF2 (SHA-256, 600.000
            Durchläufe) ein Schlüssel abgeleitet, damit verschlüsselt AES-GCM deine Antworten. Beides sind
            Standardverfahren, die jeder moderne Browser eingebaut hat.
          </li>
          <li>
            <strong>Im Link steht dann nur noch Geheimtext.</strong> Er beginnt mit <code>x1.</code> statt mit{' '}
            <code>{PAYLOAD_VERSION}.</code> und zeigt ohne Passwort nichts. Auch die Adresszeile wechselt sofort auf die
            geschützte Fassung.
          </li>
          <li>
            <strong>Das Passwort verlässt nie deinen Browser.</strong> Es wird nirgends gespeichert und nirgendwohin
            geschickt. Mindestens {MIN_PASSWORD_LENGTH} Zeichen, ein ganzer Satz ist besser.
          </li>
          <li>
            <strong>Vergessen heißt verloren.</strong> Es gibt keine Kopie, aus der sich das Ergebnis wiederherstellen
            ließe. Deshalb ist der Schutz freiwillig.
          </li>
          <li>
            <strong>Was vorher war, bleibt.</strong> Hast du den lesbaren Link schon geöffnet oder verschickt, kann er im
            Verlauf oder beim Empfänger noch stehen. Den kann keine Website zurückholen.
          </li>
        </ul>
      </section>

      <section>
        <h2>Der Test selbst</h2>
        <p>
          {PAYLOAD_ORDER_CORE.length} Aussagen im Hauptteil, {scaleCount} ausgewertete Skalen, davon {facetCount}{' '}
          Facetten unter den Hauptbereichen. Der Test ist absichtlich lang. Mit zwanzig Fragen lässt sich nicht
          unterscheiden, ob jemand unordentlich <em>und</em> unzuverlässig ist oder unordentlich <em>und trotzdem</em>{' '}
          grundsolide. Genau solche Unterschiede sind das Interessante.
        </p>
        <p>
          Viele Aussagen zählen auf mehrere Skalen zugleich. Das ist kein Trick zum Abkürzen. Persönlichkeitsmerkmale
          überlappen sich wirklich: Wer impulsiv handelt, tut das vielleicht aus ADHS-typischer Impulsivität heraus,
          vielleicht aus Geringschätzung von Regeln. Welche Deutung trägt, entscheiden die Aussagen drumherum.
        </p>
        <p>
          <strong>Was dieser Test nicht ist:</strong> ein Werkzeug für Diagnosen. Er beschreibt Tendenzen der
          Persönlichkeit, keine Krankheiten. Für echte Klarheit bei echtem Leidensdruck braucht es Menschen, keine
          Website.
        </p>
      </section>

      <section>
        <h2>Wie gut ist dieser Test wirklich?</h2>
        <p>
          Sorgfältig gebaut, aber <strong>nicht validiert</strong>. Diesen Unterschied verwischen die meisten
          Online-Tests, darum steht er hier.
        </p>
        <p>
          Eingebaut ist, was gute Testkonstruktion verlangt. Mindestens vier Aussagen je ausgewerteter Skala, Aussagen in
          beide Richtungen gegen bloßes Zustimmen, Aufmerksamkeitsfragen, eine Skala für sozial erwünschtes Antworten,
          Prozentränge nur dort, wo es veröffentlichte deutsche Normwerte gibt, und eine Anzeigegenauigkeit, die sich nach
          der Zahl der Aussagen richtet.
        </p>
        <p>
          Neu ist ein <strong>Stimmigkeitscheck</strong>. In {CONSISTENCY_GROUPS.length} Skalen gibt es Aussagen, die
          dasselbe von zwei Seiten fragen. Wer beiden voll zustimmt oder beide voll ablehnt, widerspricht sich. Ist das im
          Schnitt so häufig, wie es bei zufälligem Klicken zu erwarten wäre, zeigt das Ergebnis keinen Archetyp und keine
          Zusammenfassung, sondern sagt offen, dass sich kein klares Bild ergibt. Die Schwelle ist so gesetzt, dass in
          Simulationen fast alle Zufallsdurchläufe auffallen und stimmige Antworten praktisch nie.
        </p>
        <p>
          Nicht bestimmt sind Reliabilität und Validität, also ob die Skalen verlässlich messen und ob sie messen, was sie
          messen sollen. Das ginge nur mit einer Stichprobe, und die widerspräche dem Versprechen, keine Daten zu sammeln.
          Diese Lücke wird benannt, nicht kaschiert.
        </p>
        <p>
          Das vollständige Testmanual mit Konstruktionsregeln, Formeln und allen bekannten Schwächen liegt im Quellcode
          unter <code>docs/TESTMANUAL.md</code>.
        </p>
      </section>

      <section>
        <h2>Quellen und Lizenzen</h2>
        {ATTRIBUTIONS.map((a) => (
          <p key={a.slice(0, 30)} className="fine">
            {a}
          </p>
        ))}
      </section>

      <section>
        <h2>Offener Quellcode</h2>
        <p>
          Alles hier ist nachprüfbar: die Aussagen, das Gewicht jeder Antwort, die Formeln und die Texte. Ein
          Datenschutzversprechen ist wenig wert, wenn niemand es kontrollieren kann. Darum liegt der ganze Quellcode offen,
          unter MIT-Lizenz. Wer will, kann den Test selbst betreiben oder auseinandernehmen.
        </p>
        <p>
          Findest du einen Fehler, eine schiefe Aussage, eine fragwürdige Gewichtung oder einen Denkfehler in der
          Auswertung, dann ist das ein willkommener Beitrag.{' '}
          <a href="https://github.com/Lang-Julian/facettn" rel="noopener noreferrer">
            Zum Quellcode
          </a>
        </p>
      </section>

      <div className="closing" style={{ marginTop: 40 }}>
        <h2>Genug gelesen?</h2>
        <Link className="btn" href="/test">
          Test starten <span className="arrow" aria-hidden>→</span>
        </Link>
      </div>
    </main>
  );
}
