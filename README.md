<p align="center">
  <img src=".github/assets/banner.svg" alt="Facettn, der Persönlichkeitstest mit Facetten, der nichts von dir speichert" width="880">
</p>

<p align="center">
  <a href="https://github.com/Lang-Julian/facettn/actions/workflows/ci.yml"><img src="https://github.com/Lang-Julian/facettn/actions/workflows/ci.yml/badge.svg" alt="CI"></a>
  <img src="https://img.shields.io/badge/license-MIT-1b1a24" alt="MIT license">
  <img src="https://img.shields.io/badge/gespeicherte%20Daten-0-4a47c9" alt="Zero stored data">
  <img src="https://img.shields.io/badge/Cookies-0-1b1a24" alt="No cookies">
  <img src="https://img.shields.io/badge/Tracker-0-1b1a24" alt="No trackers">
  <img src="https://img.shields.io/badge/Abhängigkeiten-3-4b4957" alt="Three runtime dependencies">
</p>

<h1 align="center">Der Persönlichkeitstest, der nichts von dir speichert</h1>

<p align="center">
  Kein Konto. Keine E-Mail-Abfrage. Keine Datenbank. Keine Cookies, kein Tracking.<br>
  Deine Antworten werden <b>in deinem Browser</b> ausgewertet. Dein Ergebnis steckt im<br>
  URL-Fragment, dem Teil hinter dem <code>#</code>, den Browser nie an einen Server schicken.
</p>

---

## Warum das existiert

Die meisten Persönlichkeitstests im Netz folgen demselben Drehbuch: vierzig Fragen
beantworten, einen Teaser sehen, an die Wand laufen. *E-Mail eintragen, um dein
vollständiges Ergebnis freizuschalten.* Der Test war nie das Produkt. Du warst es.

Facettn ist die Gegenprobe. Die ganze Auswertung erscheint sofort und in voller Tiefe.
Es gibt kein E-Mail-Feld, weil es keine Liste gibt. Es gibt keine Löschfunktion, weil es
keine Datenbank gibt. Und weil ein Datenschutzversprechen nichts wert ist, wenn niemand
es nachprüfen kann, liegt alles offen: die Aussagen, das Gewicht jeder Antwort, die
Formeln und die Texte.

<table>
  <tr>
    <td width="50%"><img src=".github/assets/screen-landing.jpg" alt="Startseite mit dem Facettenbild"></td>
    <td width="50%"><img src=".github/assets/screen-report.jpg" alt="Auswertung im dunklen Modus mit Archetyp, Facettenbild und Porträt"></td>
  </tr>
  <tr>
    <td align="center"><sub>Startseite</sub></td>
    <td align="center"><sub>Auswertung: Archetyp, Facettenbild, die Sätze, die dich ausmachen</sub></td>
  </tr>
</table>

## Wie „nichts gespeichert“ technisch funktioniert

Der Mechanismus ist unspektakulär und über dreißig Jahre alt: das **URL-Fragment**.

```
facettn.de/ergebnis/#v3.4315224…
                     └─ verlässt den Browser nie
```

Browser behandeln alles hinter dem `#` anders als den Rest einer Adresse. Es steht
nicht in der HTTP-Anfrage, nicht im `Referer`-Header und in keinem Server-Log. Es
existiert nur auf den Geräten, die den Link haben.

Der Inhalt ist bewusst langweilig: eine Ziffer pro Antwort, in fester Reihenfolge, mit
Versionspräfix. Lesbar und nicht verschleiert, du kannst deinen eigenen Link von Hand
nachzählen. Einem System, dessen Datenhaltung man durch Lesen einer URL prüfen kann,
muss man nicht blind vertrauen.

```mermaid
flowchart LR
    A[Aussagen<br/>beantworten] -->|localStorage| B[Antworten<br/>im Browser]
    B --> C[Auswertung<br/>läuft lokal]
    C --> D["/ergebnis/#v3.4315…"]
    D -->|optional mit Passwort| L["/ergebnis/#x1.…<br/>AES-GCM"]
    D --> E[Auswertung<br/>gerendert]
    L --> E
    D -.->|Fragment wird nie<br/>übertragen| S[(Server)]
    S -.->|liefert nur<br/>statische Dateien| E
```

Was man wissen sollte:

- **Der Link ist das Ergebnis.** Als Lesezeichen speichern, um zurückzukommen. Geht er
  verloren, ist das Ergebnis weg. Auch für uns, denn es hat nie woanders existiert.
- **Teilen heißt wirklich teilen.** Wer den Link hat, sieht das Profil. Das freiwillige
  Modul zum Wohlbefinden fehlt in jedem Link zum Weitergeben. Dort steht die Frage nach
  Gedanken an den Tod, und die gehört in keinen weitergegebenen Link.
- **Auf Wunsch mit Passwort.** Ein lesbarer Link landet im Browserverlauf und in
  synchronisierten Tabs. Wer will, verschlüsselt ihn deshalb direkt im Browser
  (PBKDF2 mit SHA-256 und 600.000 Durchläufen, dann AES-GCM). Danach steht im Link nur
  noch Geheimtext mit dem Präfix `x1.`, und auch die Adresszeile wechselt sofort.
  Das Passwort wird nirgends gespeichert oder übertragen. Vergessen heißt verloren,
  darum ist der Schutz freiwillig.

<p align="center">
  <img src=".github/assets/screen-transparency.jpg" alt="Transparenz-Seite" width="720">
</p>

## Das Instrument

| | |
|---|---|
| **Aussagen** | 173 inhaltliche, 15 Duelle zu Love Styles, 3 Aufmerksamkeitsfragen, 3 zu sozialer Erwünschtheit. Dazu 16 freiwillige Fragen zum Wohlbefinden (PHQ-9, GAD-7) |
| **Dauer** | rund 23 Minuten, in sechs Abschnitten mit Pausen |
| **Skalen** | 52 ausgewertete Skalen: 5 Big-Five-Bereiche mit je 3 Facetten, ADHS-Züge (2 Facetten), autistische Züge (6 Facetten), Masking, Anspruchsabhängigkeit der Aufmerksamkeit, 4 Skalen zu Durchsetzung, kognitive und affektive Empathie, 3 Bindungsskalen, 6 Love Styles, 5 Skalen zu Sensibilität und Anspruch |
| **Auswertung** | Archetyp, Facettenbild aus 10 Achsen, die Sätze, die dich ausmachen, alle Skalen auf einen Blick mit der Spannweite ihrer Facetten, erkannte Wechselwirkungen, Mythen und Fakten, Alltagstipps, Quellen mit DOIs, Teilbild, Vergleich, PDF-Export |

Aussagen zählen bewusst auf **mehrere Skalen zugleich**. Das ist kein Trick zum
Abkürzen. Merkmale überlappen sich wirklich: Wer impulsiv handelt, tut das vielleicht
aus ADHS-typischer Impulsivität heraus, vielleicht aus Geringschätzung von Regeln. Die
Aussagen drumherum entscheiden, welche Lesart trägt.

Der Test ist mit Absicht lang. Mit zwanzig Fragen lässt sich nicht unterscheiden, ob
jemand unordentlich **und** unzuverlässig ist oder unordentlich **und trotzdem**
grundsolide. Genau das ist der interessante Teil, daher Facetten unter jedem Bereich.

### Stimmigkeitscheck

In 39 Skalen gibt es Aussagenpaare, die dasselbe von zwei Seiten fragen. Wer beiden
voll zustimmt oder beide voll ablehnt, widerspricht sich. Der Mittelwert dieser
Widersprüche über alle Skalen ergibt einen Index. Ab 1,35 gilt ein Durchlauf als nicht
lesbar: Die Auswertung zeigt dann keinen Archetyp und keine Zusammenfassung, sondern
sagt offen, dass sich kein klares Bild ergibt. Die Schwelle ist per Simulation gesetzt.
Stimmige Antwortende liegen selbst mit viel Streuung im 99. Perzentil bei 1,31, reine
Zufallsklicks schon im 1. Perzentil bei 1,36. In `npm run verify` fallen mindestens 190
von 200 Zufallsdurchläufen auf.

### Was dieser Test nicht ist

Kein Werkzeug für Diagnosen. Er beschreibt Ausprägungen von Persönlichkeit, also Züge
und Tendenzen, keine Krankheiten. Nichts hier erkennt oder diagnostiziert etwas, und die
Sprache ist bewusst so gehalten (siehe die Notiz in `src/lib/content/copy.ts`). Für
echte Klarheit bei echtem Leidensdruck braucht es Menschen, keine Website.

## Lizenzstatus der Aussagen

Jede inhaltliche Aussage ist eine **eigene deutsche Formulierung**, für dieses Projekt
geschrieben. Sie orientieren sich an publizierten *Konstrukten*: der Facettenstruktur
der Big Five (IPIP, BFI-2), den DSM-5-Bereichen für Aufmerksamkeit und Hyperaktivität,
der Forschung zu Camouflaging, dem triarchischen Psychopathie-Modell, den
ECR-Bindungsdimensionen und der Sensory Processing Sensitivity. Wortlaut aus geschützten
Skalen wird nicht übernommen. Das hält das Repository MIT-sauber.

Die einzigen übernommenen Instrumente sind **PHQ-9 und GAD-7** in der deutschen Fassung
(Löwe, Spitzer, Zipfel und Herzog, Übersetzung Universitätsklinik Heidelberg), vom
Rechteinhaber zur freien Vervielfältigung freigegeben und hier in die Du-Form gebracht.

Dieses Projekt ist nicht mit den Autorinnen und Autoren der Originalinstrumente
verbunden. Das vollständige Quellenverzeichnis mit DOIs liegt in
[`src/lib/content/references.ts`](src/lib/content/references.ts) und steht in jeder
Auswertung.

## Architektur

```
src/lib/engine/      Reines Scoring: Umpolung, Normierung über Mehrfachladungen,
                     Perzentile, Bänder, Validität und Stimmigkeitscheck,
                     Archetyp, Match-Formel. Kein I/O, vollständig getestet.
src/lib/seed/        Aussagen mit Ladungsmatrix, Skalen mit Facetten, Archetypen,
                     publizierte Normwerte.
src/lib/share/       Link-Codec, Passwortschutz (WebCrypto), Teilbild (Canvas).
src/lib/content/     Texte zu Dimensionen, Mustern, Porträt und Familien,
                     Quellen, Rechtstexte.
src/lib/crystal.ts   Die Geometrie des Facettenbilds.
src/lib/profile.ts   Antworten zu vollständigem Profil. Läuft im Browser.
src/app/             Startseite, /test, /ergebnis, /vergleich, /transparenz,
                     /archetyp/[slug] (statisch), Rechtsseiten.
```

Es gibt kein `api/`-Verzeichnis, keinen Datenbank-Client und kein ORM. Diese
Abwesenheit ist das Feature. Laufzeit-Abhängigkeiten: `next`, `react`, `react-dom`.
Schriften kommen vom System, nichts wird von fremden Servern geladen.

## Rechtsseiten sind ein Gate, kein TODO

Ein öffentlich erreichbares deutschsprachiges Angebot braucht ein vollständiges
Impressum (§ 5 DDG). Die Betreiberangaben liegen deshalb als getippte Konfiguration in
[`src/lib/content/legal.ts`](src/lib/content/legal.ts), und
[`scripts/check-legal.ts`](scripts/check-legal.ts) **bricht das Deployment ab**, solange
ein Pflichtfeld leer ist:

```bash
npm run check:legal    # beendet sich mit Fehler, solange unvollständig
npm run build:public   # Prüfung, Build und Build-Prüfung, genutzt vom Pages-Workflow
```

Lokal baut und läuft die Seite auch mit leeren Feldern. Blockiert wird nur der Weg, der
sie öffentlich erreichbar macht, denn genau dort entsteht die Pflicht.

## Entwicklung

```bash
npm ci
npm run dev        # http://localhost:3000
npm test           # 82 Unit-Tests
npm run verify     # 87 Prüfungen über den ganzen Fragebogen
npm run typecheck && npm run lint && npm run build
```

Alle Seiten sind statisch vorgerendert. Kein serverseitiger Zustand, keine
Umgebungsvariablen für Betrieb oder Deployment, hostbar überall, wo Dateien ausgeliefert
werden. Die CI läuft ohne ein einziges Secret, und genau das belegt, dass hier nichts zu
konfigurieren ist.

Nach dem Build prüft `npm run check:build` das ausgelieferte HTML: CSP auf jeder Seite,
kein `unsafe-eval`, kein fremder Host, und im sichtbaren Text weder Gedankenstrich noch
Semikolon. Dieselbe Stilregel prüft ein Unit-Test schon im Quelltext.

## Mitmachen

Eine schief formulierte Aussage, ein Gewicht, das der Prüfung nicht standhält, ein
Denkfehler in der Auswertung: Das ist ein willkommener Beitrag. Siehe
[CONTRIBUTING.md](CONTRIBUTING.md) für die Grundregeln, die nicht verhandelbar sind.

## Status und offene Punkte

Ehrlichkeit über den Reifegrad gehört zur Vertrauenswürdigkeit:

- Die eigenen Aussagen sind **psychometrisch noch nicht validiert**. Vor Aussagen über
  Reliabilität oder Faktorstruktur braucht es eine Pilotstudie (N ≥ 300).
- Perzentile gibt es nur für die Big-Five-Bereiche (deutsche BFI-2-Referenzstichprobe,
  Danner et al. 2019, N = 770). Die übrigen Skalen zeigen Rohwerte ohne
  Bevölkerungsvergleich, statt einen zu erfinden.
- Die Gewichte der Mehrfachladungen sind theoriegeleitete Startwerte und warten auf
  empirische Kalibrierung.

## Lizenz

MIT, siehe [LICENSE](LICENSE).
