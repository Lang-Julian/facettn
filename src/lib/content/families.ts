// The five families every reported scale belongs to. They drive the colour of a
// scale wherever it appears (overview, detail sections, the crystal) and the order
// of the "Auf einen Blick" overview.
//
// Colours are CSS custom properties defined in globals.css (`--f-<key>`), with a
// light and a dark value each. The hex values here are the light-theme ones and are
// only used where CSS cannot reach — drawing the share image on a canvas.

export type FamilyKey = 'temperament' | 'focus' | 'drive' | 'closeness' | 'sense';

export interface OverviewRow {
  /** Scale shown as the row's main dot. `dark` is the radar aggregate. */
  id: string;
  label: string;
  /** Facets drawn as small marks on the same track. */
  facets?: string[];
  /** Key of the detail section this row links to. */
  section: string;
}

export interface Family {
  key: FamilyKey;
  title: string;
  /** Light-theme colour, for canvas drawing only. */
  hex: string;
  rows: OverviewRow[];
}

export const FAMILIES: Family[] = [
  {
    key: 'temperament',
    title: 'Temperament',
    hex: '#4a47c9',
    rows: [
      { id: 'big5_E', label: 'Extraversion', facets: ['e_gesellig', 'e_durchsetzung', 'e_energie'], section: 'big5_E' },
      { id: 'big5_A', label: 'Verträglichkeit', facets: ['a_mitgefuehl', 'a_respekt', 'a_vertrauen'], section: 'big5_A' },
      { id: 'big5_C', label: 'Gewissenhaftigkeit', facets: ['c_ordnung', 'c_fleiss', 'c_verantwortung'], section: 'big5_C' },
      { id: 'big5_N', label: 'Emotionale Sensibilität', facets: ['n_angst', 'n_nieder', 'n_labil'], section: 'big5_N' },
      { id: 'big5_O', label: 'Offenheit', facets: ['o_neugier', 'o_aesthetik', 'o_fantasie'], section: 'big5_O' },
    ],
  },
  {
    key: 'focus',
    title: 'Aufmerksamkeit & Wahrnehmung',
    hex: '#0d7f76',
    rows: [
      { id: 'adhs', label: 'ADHS-Züge', facets: ['adhs_unauf', 'adhs_hyper'], section: 'adhs' },
      {
        id: 'autism',
        label: 'Autistische Züge',
        facets: ['au_sozial', 'au_detail', 'au_routine', 'au_sensorik', 'au_interesse', 'au_woertlich'],
        section: 'autism',
      },
      { id: 'masking', label: 'Masking', section: 'masking' },
    ],
  },
  {
    key: 'drive',
    title: 'Durchsetzung & Empathie',
    hex: '#b84a24',
    rows: [
      { id: 'dark_bold', label: 'Furchtlosigkeit', section: 'dark' },
      { id: 'dark_mean', label: 'Kühle Durchsetzung', section: 'dark' },
      { id: 'dark_disinh', label: 'Impulsivität & Regelferne', section: 'dark' },
      { id: 'dark_grand', label: 'Grandiosität', section: 'dark' },
      { id: 'emp_cog', label: 'Kognitive Empathie', section: 'empathy' },
      { id: 'emp_aff', label: 'Affektive Empathie', section: 'empathy' },
    ],
  },
  {
    key: 'closeness',
    title: 'Nähe',
    hex: '#b8325f',
    rows: [
      { id: 'att_secure', label: 'Bindungssicherheit', section: 'attachment' },
      { id: 'att_anx', label: 'Bindungsangst', section: 'attachment' },
      { id: 'att_avoid', label: 'Bindungsvermeidung', section: 'attachment' },
    ],
  },
  {
    key: 'sense',
    title: 'Sensibilität & Anspruch',
    hex: '#9a6a10',
    rows: [
      { id: 'hsp', label: 'Hochsensibilität', section: 'sensitivity' },
      { id: 'rejection_sens', label: 'Zurückweisungs-Sensibilität', section: 'sensitivity' },
      { id: 'alexithymia', label: 'Mühe beim Benennen von Gefühlen', section: 'sensitivity' },
      { id: 'perf_self', label: 'Eigener Anspruch', section: 'perfectionism' },
      { id: 'perf_social', label: 'Erwarteter Anspruch', section: 'perfectionism' },
    ],
  },
];

/** Family of every detail section, so each section can carry its colour. */
export const SECTION_FAMILY: Record<string, FamilyKey> = {
  big5_E: 'temperament',
  big5_A: 'temperament',
  big5_C: 'temperament',
  big5_N: 'temperament',
  big5_O: 'temperament',
  adhs: 'focus',
  autism: 'focus',
  masking: 'focus',
  empathy: 'drive',
  dark: 'drive',
  attachment: 'closeness',
  love: 'closeness',
  perfectionism: 'sense',
  sensitivity: 'sense',
};

const SCALE_FAMILY = new Map<string, FamilyKey>();
for (const f of FAMILIES) {
  for (const r of f.rows) {
    SCALE_FAMILY.set(r.id, f.key);
    for (const id of r.facets ?? []) SCALE_FAMILY.set(id, f.key);
  }
}
for (const id of ['love_klartext', 'love_momente', 'love_anpacken', 'love_naehe', 'love_wachstum', 'love_zeichen']) {
  SCALE_FAMILY.set(id, 'closeness');
}
SCALE_FAMILY.set('attn_challenge', 'focus');
SCALE_FAMILY.set('dark', 'drive');

export function familyOf(scaleId: string): FamilyKey {
  return SCALE_FAMILY.get(scaleId) ?? 'temperament';
}

export const FAMILY_HEX: Record<FamilyKey, string> = Object.fromEntries(
  FAMILIES.map((f) => [f.key, f.hex]),
) as Record<FamilyKey, string>;
