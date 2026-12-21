'use client';

// Table of contents for a long report. A left rail on wide screens, a sticky row of
// chips on a phone, and in both cases it marks the section being read.

import { useEffect, useRef, useState } from 'react';

export interface NavItem {
  id: string;
  label: string;
}

export default function ReportNav({ items }: { items: NavItem[] }) {
  const [active, setActive] = useState(items[0]?.id);
  const listRef = useRef<HTMLOListElement>(null);

  useEffect(() => {
    const sections = items
      .map((i) => document.getElementById(i.id))
      .filter((el): el is HTMLElement => el !== null);
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) setActive(visible[0].target.id);
      },
      { rootMargin: '-20% 0px -65% 0px' },
    );
    sections.forEach((s) => observer.observe(s));
    return () => observer.disconnect();
  }, [items]);

  // Keep the active chip in view on the horizontal phone bar.
  useEffect(() => {
    const el = listRef.current?.querySelector<HTMLAnchorElement>(`a[href="#${active}"]`);
    const list = listRef.current;
    if (!el || !list || list.scrollWidth <= list.clientWidth) return;
    list.scrollTo({ left: el.offsetLeft - 16, behavior: 'smooth' });
  }, [active]);

  return (
    <nav className="report-nav no-print" aria-label="Abschnitte der Auswertung">
      <ol ref={listRef}>
        {items.map((i) => (
          <li key={i.id}>
            <a href={`#${i.id}`} aria-current={active === i.id ? 'true' : undefined}>
              {i.label}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}
