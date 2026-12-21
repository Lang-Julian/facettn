// One sentence per scale and direction — the raw material for the personal summary
// at the top of the result ("Was dich ausmacht").
//
// Rules for these lines, same as everywhere in the result text:
// - Second person, present tense, plain German. Something a reader recognises in
//   their own week, not a construct definition.
// - Both poles are written as a way of being, not as a deficit. A low score is a
//   description too.
// - No diagnostic vocabulary. ADHS and autism lines describe everyday tendencies
//   ("Fokus driftet ab"), never a condition.
// - Facet lines stay close to what the facet's items actually ask, so the summary
//   cannot claim more than the questions measured.

export interface TraitLine {
  high: string;
  low: string;
}

export const TRAIT_LINES: Record<string, TraitLine> = {
  // ---------- Big Five domains ----------
  big5_E: {
    high: 'Gesellschaft lädt dich auf. Du gehst unter Leute, um Energie zu tanken.',
    low: 'Du tankst eher im Rückzug auf als in Gesellschaft.',
  },
  big5_A: {
    high: 'Du gehst mit Wohlwollen auf Menschen zu und suchst eher Einigung als Sieg.',
    low: 'Du bist direkt und lässt dich nicht leicht vereinnahmen.',
  },
  big5_C: {
    high: 'Struktur und Verlässlichkeit gehören bei dir zur Grundausstattung.',
    low: 'Du lässt Dinge lieber offen, als sie durchzuplanen.',
  },
  big5_N: {
    high: 'Sorgen und Stimmungen kommen bei dir deutlich an.',
    low: 'Dich bringt so schnell nichts aus der Ruhe.',
  },
  big5_O: {
    high: 'Neues, Ideen und Schönes ziehen dich an.',
    low: 'Du hältst dich lieber an Bewährtes als an Experimente.',
  },

  // ---------- Big Five facets ----------
  e_gesellig: {
    high: 'Unter Menschen blühst du auf.',
    low: 'Ein Abend allein ist für dich Erholung, kein Verzicht.',
  },
  e_durchsetzung: {
    high: 'Du ergreifst selbstverständlich das Wort und übernimmst die Führung.',
    low: 'Du überlässt anderen gern die Bühne.',
  },
  e_energie: {
    high: 'Dein Grundtempo ist hoch, du bist fast immer in Bewegung.',
    low: 'Dein Tempo ist ruhig und gleichmäßig.',
  },
  a_mitgefuehl: {
    high: 'Das Wohl anderer geht dir nahe, und du hilfst von selbst.',
    low: 'Du trennst klar zwischen deinen Problemen und denen anderer.',
  },
  a_respekt: {
    high: 'Auch im Streit bleibst du fair und schonend im Ton.',
    low: 'Du sagst ungefiltert, was du denkst.',
  },
  a_vertrauen: {
    high: 'Du gibst Menschen erst einmal einen Vertrauensvorschuss.',
    low: 'Vertrauen muss man sich bei dir erst verdienen.',
  },
  c_ordnung: {
    high: 'Bei dir hat alles seinen Platz und seinen Plan.',
    low: 'Mit Unordnung kommst du gut zurecht. Struktur ist nicht dein Werkzeug.',
  },
  c_fleiss: {
    high: 'Was du anfängst, bringst du zu Ende.',
    low: 'Neues reizt dich mehr als das Fertigstellen.',
  },
  c_verantwortung: {
    high: 'Auf deine Zusagen ist Verlass.',
    low: 'Zusagen und Fristen rutschen dir leichter durch, als dir lieb ist.',
  },
  n_angst: {
    high: 'Dein Kopf spielt gern im Voraus durch, was schiefgehen könnte.',
    low: 'Ungewissheit raubt dir selten den Schlaf.',
  },
  n_nieder: {
    high: 'Stimmungstiefs gehen bei dir tief und halten an.',
    low: 'Rückschläge steckst du schnell weg.',
  },
  n_labil: {
    high: 'Deine Gefühlslage kann innerhalb weniger Stunden kippen.',
    low: 'Deine Stimmung bleibt über den Tag stabil.',
  },
  o_neugier: {
    high: 'Du willst verstehen, wie Dinge im Kern funktionieren.',
    low: 'Dir reicht, dass etwas funktioniert. Das Warum ist zweitrangig.',
  },
  o_aesthetik: {
    high: 'Kunst, Musik und schöne Räume berühren dich tief.',
    low: 'Ob etwas schön ist, spielt für dich kaum eine Rolle.',
  },
  o_fantasie: {
    high: 'In deinem Kopf laufen ganze Szenen ab.',
    low: 'Du denkst eher konkret als in Bildern.',
  },

  // ---------- Aufmerksamkeit ----------
  adhs: {
    high: 'Deine Aufmerksamkeit folgt eher dem Reiz als dem Plan.',
    low: 'Fokus und Geduld kosten dich wenig Kraft.',
  },
  adhs_unauf: {
    high: 'Dein Fokus driftet leicht ab, besonders bei Zähem.',
    low: 'Du bleibst auch bei zähen Aufgaben bei der Sache.',
  },
  adhs_hyper: {
    high: 'In dir ist oft Unruhe, Warten und Stillsitzen fallen dir schwer.',
    low: 'Du kannst gut warten und still zuhören.',
  },

  // ---------- Wahrnehmung ----------
  autism: {
    high: 'Du nimmst die Welt detailreich und direkt wahr. Zwischentöne und Reize kosten dich mehr Kraft als andere.',
    low: 'Soziale Zwischentöne und Planänderungen kosten dich wenig.',
  },
  au_sozial: {
    high: 'Ungeschriebene Regeln und Andeutungen erschließen sich dir erst mit Aufwand.',
    low: 'Du spürst intuitiv, was in einer Gruppe gerade angemessen ist.',
  },
  au_detail: {
    high: 'Dir fallen Kleinigkeiten auf, die andere übersehen.',
    low: 'Du achtest eher aufs Ganze als aufs Detail.',
  },
  au_routine: {
    high: 'Feste Abläufe geben dir Halt, Planänderungen kosten dich Kraft.',
    low: 'Spontane Planänderungen bringen dich nicht aus dem Takt.',
  },
  au_sensorik: {
    high: 'Geräusche, Licht und Stoffe kommen bei dir ungefiltert an.',
    low: 'Lärm und Gewusel stören dich kaum.',
  },
  au_interesse: {
    high: 'In deine Themen tauchst du stundenlang und tief ein.',
    low: 'Du interessierst dich breit, statt dich in einem Thema zu vergraben.',
  },
  au_woertlich: {
    high: 'Für dich gilt: gesagt ist gemeint.',
    low: 'Zwischen den Zeilen zu lesen fällt dir leicht.',
  },
  masking: {
    high: 'Du passt dich in Gesellschaft bewusst an, und das kostet Kraft.',
    low: 'Du bist überall ziemlich derselbe Mensch.',
  },

  // ---------- Durchsetzung ----------
  dark_bold: {
    high: 'Druck und Risiko machen dich klarer statt nervöser.',
    low: 'Riskanten Situationen gehst du lieber aus dem Weg.',
  },
  dark_mean: {
    high: 'Du verfolgst deine Ziele auch dann, wenn andere dabei verlieren.',
    low: 'Du verzichtest lieber selbst, als jemanden zu übervorteilen.',
  },
  dark_disinh: {
    high: 'Du handelst im Moment und liest Regeln eher als Vorschlag.',
    low: 'Du denkst Entscheidungen gründlich durch, bevor du handelst.',
  },
  dark_grand: {
    high: 'Du traust dir mehr zu als den meisten in deinem Umfeld.',
    low: 'Du siehst dich als einen Menschen unter vielen.',
  },

  // ---------- Empathie ----------
  emp_cog: {
    high: 'Du erkennst schnell, was in anderen vorgeht.',
    low: 'Was andere denken, erschließt sich dir eher durch Nachfragen als durch Ahnen.',
  },
  emp_aff: {
    high: 'Gefühle anderer gehen direkt auf dich über.',
    low: 'Fremde Gefühle reißen dich selten mit.',
  },

  // ---------- Bindung ----------
  att_anx: {
    high: 'In engen Beziehungen sorgst du dich schnell um Nähe und Verlust.',
    low: 'Du vertraust darauf, dass wichtige Menschen bleiben.',
  },
  att_avoid: {
    high: 'Wird es zu nah, brauchst du Abstand.',
    low: 'Du lässt Menschen nah an dich heran.',
  },
  att_secure: {
    high: 'Nähe und Eigenständigkeit gehen bei dir gut zusammen.',
    low: 'In engen Beziehungen bist du selten ganz entspannt.',
  },

  // ---------- Anspruch & Sensibilität ----------
  perf_self: {
    high: 'Du setzt dir Maßstäbe, die sonst niemand von dir verlangt.',
    low: 'Gut genug ist für dich meistens wirklich gut genug.',
  },
  perf_social: {
    high: 'Du spürst den Druck, vor anderen fehlerlos sein zu müssen.',
    low: 'Fremder Perfektionsdruck erreicht dich kaum.',
  },
  hsp: {
    high: 'Reize und Stimmungen kommen bei dir intensiver an als bei den meisten.',
    low: 'Trubel und Reize steckst du gut weg.',
  },
  rejection_sens: {
    high: 'Kritik und vermutete Ablehnung treffen dich härter, als du zeigst.',
    low: 'Kritik perlt eher an dir ab.',
  },
  alexithymia: {
    high: 'Eigene Gefühle zu benennen fällt dir schwer.',
    low: 'Du kannst genau benennen, was du gerade fühlst.',
  },
};

/** What each love style means as the thing someone would miss most. */
export const LOVE_PHRASES: Record<string, string> = {
  love_klartext: 'ausgesprochene Wertschätzung',
  love_momente: 'ungeteilte gemeinsame Zeit',
  love_anpacken: 'konkrete Entlastung im Alltag',
  love_naehe: 'körperliche Nähe',
  love_wachstum: 'gemeinsam an etwas zu wachsen',
  love_zeichen: 'kleine Zeichen, dass jemand an dich denkt',
};
