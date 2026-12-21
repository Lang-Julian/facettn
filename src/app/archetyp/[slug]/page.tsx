// One indexable page per archetype, generated at build time.

import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ARCHETYPES, ARCHETYPE_BY_ID } from '@/lib/seed/archetypes';
import { SCALE_BY_ID } from '@/lib/seed/scales';
import { PAYLOAD_ORDER_CORE } from '@/lib/seed/items';
import { RADAR_SCALES } from '@/lib/content/dimensions';
import { familyOf } from '@/lib/content/families';
import { archetypeShape } from '@/lib/archetypeShape';
import Crystal from '@/components/Crystal';

const MINUTES = Math.round((PAYLOAD_ORDER_CORE.length * 7) / 60);
const AXIS_FAMILIES = RADAR_SCALES.map((s) => familyOf(s.id));

export function generateStaticParams() {
  return ARCHETYPES.map((a) => ({ slug: a.id }));
}

export async function generateMetadata(props: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await props.params;
  const a = ARCHETYPE_BY_ID.get(slug);
  if (!a) return {};
  return {
    title: `${a.nameDe} (${a.nameEn})`,
    description: a.descriptionDe,
  };
}

export default async function ArchetypePage(props: { params: Promise<{ slug: string }> }) {
  const { slug } = await props.params;
  const a = ARCHETYPE_BY_ID.get(slug);
  if (!a) notFound();

  const others = ARCHETYPES.filter((x) => x.id !== a.id);

  return (
    <main>
      <section className="arch-hero">
        <div>
          <span className="kicker">Archetyp</span>
          <h1>{a.nameDe}</h1>
          <div className="en">{a.nameEn}</div>
          <p className="hook">{a.descriptionDe}</p>
        </div>
        <Crystal values={archetypeShape(a)} families={AXIS_FAMILIES} size={220} title={`Idealisierter Stein: ${a.nameDe}`} />
      </section>

      <div className="card">
        <h2 style={{ marginTop: 0 }}>Was diesen Archetyp ausmacht</h2>
        {a.dims.length > 0 ? (
          <ul className="check-list">
            {a.dims.map((d) => (
              <li key={d.scaleId}>
                <strong>{SCALE_BY_ID.get(d.scaleId)?.nameDe}</strong> {d.invert ? 'eher niedrig' : 'deutlich ausgeprägt'}
              </li>
            ))}
          </ul>
        ) : (
          <p>Kein einzelner Bereich sticht heraus. Das Profil ist breit und ausgeglichen.</p>
        )}
        <h3>Typische Stärken</h3>
        <ul className="pill-list">
          {a.strengths.map((s) => (
            <li key={s}>{s}</li>
          ))}
        </ul>
        <h3>Woran man wachsen kann</h3>
        <ul className="tight-list">
          {a.growthAreas.map((g) => (
            <li key={g}>{g}</li>
          ))}
        </ul>
        <p className="fine" style={{ marginTop: 20 }}>
          Ein Archetyp ist eine Abkürzung für das, was in einem Profil am stärksten heraussticht. Er ist keine Schublade
          und erst recht keine Diagnose. Der Stein oben ist idealisiert, ein echtes Profil ist nie so aufgeräumt.
        </p>
      </div>

      <section className="closing" style={{ marginTop: 56 }}>
        <span className="kicker">Rund {MINUTES} Minuten</span>
        <h2>Welcher Stein bist du?</h2>
        <Link className="btn" href="/test">
          Test starten <span className="arrow" aria-hidden>→</span>
        </Link>
      </section>

      <section className="section" style={{ paddingTop: 24 }}>
        <h2 style={{ fontSize: '1.4rem' }}>Die anderen dreizehn</h2>
        <div className="archetypes">
          {others.map((x) => (
            <Link key={x.id} href={`/archetyp/${x.id}`}>
              <Crystal values={archetypeShape(x)} families={AXIS_FAMILIES} size={120} />
              <span className="name">{x.nameDe}</span>
              <span className="en">{x.nameEn}</span>
            </Link>
          ))}
        </div>
      </section>
    </main>
  );
}
