// Legal and UX copy.
//
// The MDR line is a language line, not a formality: the moment this product claims
// to detect, screen for or diagnose a condition, it becomes a regulated medical
// device. Everything here therefore speaks of "Züge" and "Tendenzen" and never of
// "Verdacht auf", "Screening" or "Diagnose". Changing these strings is a compliance
// decision, not a copy tweak.
//
// Voice: one thought per sentence, the reader's words, no dash joins, no
// semicolons. A build check holds the rendered pages to that.
//
// There is deliberately no consent copy: the app processes nothing on a server, so
// there is no processing to consent to.

export const DISCLAIMER_FOOTER =
  'Facettn dient der Unterhaltung und der Selbstreflexion. Es ist kein medizinisches ' +
  'Diagnose- oder Screening-Instrument und ersetzt keine ärztliche oder psychotherapeutische ' +
  'Beratung. Wenn es dir psychisch nicht gut geht, wende dich bitte an eine Fachperson.';

export const DISCLAIMER_PRE_TEST =
  'Am Ende steht ein Profil deiner Tendenzen, keine Diagnose. Es gibt keine richtigen oder ' +
  'falschen Antworten. Antworte spontan, der erste Impuls ist meistens der ehrlichste.';

export const DISCLAIMER_RESULT =
  'Dein Ergebnis beschreibt Tendenzen, keine Krankheiten. „Züge“ meint Ausprägungen von ' +
  'Persönlichkeit, nicht den Verdacht auf eine Störung. Wenn dich etwas belastet, sprich mit ' +
  'einer Ärztin, einem Psychotherapeuten oder einer Beratungsstelle.';

export const PRIVACY_PROMISE = {
  headline: 'Deine Antworten bleiben auf diesem Gerät.',
  points: [
    'Kein Konto, keine E-Mail-Adresse, keine Wand vor dem Ergebnis.',
    'Die Auswertung rechnet dein Browser, kein Server.',
    'Es gibt keine Datenbank. Darum gibt es auch nichts zu löschen.',
    'Keine Cookies, kein Tracking, keine Analyse-Skripte.',
    'Dein Ergebnis steckt im Link, hinter dem #. Diesen Teil schicken Browser nie an einen Server.',
  ],
};

export const CRISIS_BANNER = {
  title: 'Wenn es dir gerade sehr schlecht geht: Du bist nicht allein.',
  lines: [
    'Die TelefonSeelsorge ist kostenlos, anonym und rund um die Uhr erreichbar:',
    '0800 111 0 111 · 0800 111 0 222 · 116 123',
    'Auch per Chat und Mail: telefonseelsorge.de',
    'Unter 25? krisenchat.de schreibt mit dir per WhatsApp oder SMS, rund um die Uhr.',
    'In akuter Lebensgefahr: Notruf 112.',
  ],
};

export const WELLBEING_INTRO =
  'Die nächsten 16 Fragen drehen sich darum, wie es dir in den letzten zwei Wochen ging. ' +
  'Dieser Teil ist freiwillig. Wenn du ihn beantwortest, bleiben diese Antworten trotzdem ' +
  'aus jedem Link heraus, den du weitergibst.';

export const ATTRIBUTIONS = [
  'Alle Fragen des Hauptteils sind eigene deutsche Formulierungen, geschrieben für diesen Test. ' +
    'Sie orientieren sich an veröffentlichten Konstrukten: der Facettenstruktur des Fünf-Faktoren-Modells (IPIP, BFI-2), ' +
    'den Aufmerksamkeits- und Hyperaktivitätsbereichen des DSM-5, der Camouflaging-Forschung, dem triarchischen ' +
    'Psychopathie-Modell und den Bindungsdimensionen des ECR. Wortlaut aus geschützten Skalen übernehmen sie nicht.',
  'Das freiwillige Modul zum Wohlbefinden nutzt PHQ-9 und GAD-7 in der deutschen Fassung (Löwe, Spitzer, Zipfel und Herzog, ' +
    'Übersetzung der Medizinischen Universitätsklinik Heidelberg). Der Rechteinhaber hat beide ausdrücklich zur freien ' +
    'Vervielfältigung freigegeben.',
  'Dieser Test steht in keiner Verbindung zu den Autorinnen und Autoren der genannten Original-Instrumente.',
  'Die Perzentile der Big-Five-Bereiche beziehen sich auf die deutsche BFI-2-Referenzstichprobe (Danner et al. 2019, N = 770). ' +
    'Für die übrigen Skalen gibt es noch keine eigenen Normdaten. Dort steht der Rohwert ohne Vergleich mit der Bevölkerung.',
];

export const MOTIVATORS: Record<number, string> = {
  1: 'Der Grundton steht. Ab hier wird es persönlicher.',
  2: 'Antrieb und Struktur sind erfasst. Das war der längste Abschnitt.',
  3: 'Fokus und Wahrnehmung sind drin. Mehr als die Hälfte liegt hinter dir.',
  4: 'Die schwierigsten Fragen sind geschafft.',
  5: 'Nur noch ein kurzer Abschnitt.',
  6: 'Alle Facetten sind gesammelt.',
};

export const BLOCK_META: Record<number, { name: string; num: string; note: string }> = {
  1: { name: 'Dein Grundton', num: '01', note: 'Wie du auf Menschen zugehst.' },
  2: { name: 'Antrieb & Struktur', num: '02', note: 'Wie du mit Aufgaben, Druck und Stimmungen umgehst.' },
  3: { name: 'Fokus & Wahrnehmung', num: '03', note: 'Aufmerksamkeit, Reize und der Blick fürs Detail.' },
  4: { name: 'Innenleben & Durchsetzung', num: '04', note: 'Empathie, Anpassung und wie du dich behauptest.' },
  5: { name: 'Nähe & Liebe', num: '05', note: 'Bindung und woran du Zuneigung erkennst.' },
  6: { name: 'Feinfühligkeit', num: '06', note: 'Sensibilität und wie gut du deine Gefühle liest.' },
  7: { name: 'Wohlbefinden', num: '07', note: 'Freiwillig und nie Teil eines geteilten Links.' },
};

export const VALIDITY_NOTES = {
  attentionFail:
    'Eine Kontrollfrage wurde anders beantwortet als erbeten. Das kann ein Verklicker sein. Lies dein Ergebnis trotzdem mit etwas Abstand.',
  fastResponding:
    'Du hast im Schnitt sehr schnell geantwortet. Bei schnellem Durchklicken werden die Werte unschärfer.',
  straightlining:
    'Du hast meistens dieselbe Antwortstufe gewählt. Dadurch lassen sich die Skalen kaum voneinander unterscheiden.',
  sdHigh:
    'Einige Kontrollfragen deuten auf ein sehr positives Selbstbild hin. Das ist menschlich, kann dein Profil aber an manchen Stellen schönen.',
  inconsistent:
    'Gegensätzliche Aussagen hast du oft gleich beantwortet, etwa beiden zugestimmt. So entsteht kein stimmiges Bild, nur Rauschen.',
};
