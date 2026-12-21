'use client';

// Forced choice for the love-style pairs.
//
// Preferences need a trade-off, not agreement: on a rating scale nearly everyone
// endorses "kind words mean a lot to me", which flattens the profile. Here the two
// options compete, so answering costs a decision. Two large cards, side by side on
// wide screens and stacked on a phone. Keys 1 and 2 pick.

import { useEffect, useRef, useState } from 'react';

export default function ChoiceScale({
  name,
  question,
  optionA,
  optionB,
  value,
  onSelect,
}: {
  name: string;
  question: string;
  optionA: string;
  optionB: string;
  value?: number;
  onSelect: (value: number) => void;
}) {
  const [selected, setSelected] = useState<number | undefined>(value);
  const [committing, setCommitting] = useState(false);
  const byPointer = useRef(false);

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const el = document.activeElement;
      if (el instanceof HTMLInputElement && el.type !== 'radio') return;
      if (e.key !== '1' && e.key !== '2') return;
      e.preventDefault();
      const v = Number(e.key);
      setSelected(v);
      setCommitting(true);
      setTimeout(() => onSelect(v), 160);
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onSelect]);

  function choose(v: number) {
    setSelected(v);
    if (!byPointer.current) return;
    byPointer.current = false;
    setCommitting(true);
    try {
      navigator.vibrate?.(8);
    } catch {
      /* not available */
    }
    setTimeout(() => onSelect(v), 260);
  }

  const capitalise = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

  const option = (v: 1 | 2, label: string) => (
    <label className="duel-opt">
      <input
        type="radio"
        name={name}
        value={v}
        checked={selected === v}
        onPointerDown={() => (byPointer.current = true)}
        onChange={() => choose(v)}
      />
      <span className="letter" aria-hidden>{v}</span>
      <span>{capitalise(label)}</span>
    </label>
  );

  return (
    <div>
      <fieldset className="duel" disabled={committing}>
        <legend className="sr-only">{question}</legend>
        {option(1, optionA)}
        <span className="duel-or" aria-hidden>oder</span>
        {option(2, optionB)}
      </fieldset>
      <p className="quiz-hint" aria-hidden>
        Beides zählt. Entscheide, was dir <em>mehr</em> fehlen würde. Tasten <kbd>1</kbd> und <kbd>2</kbd>.
      </p>
      {selected !== undefined && !committing ? (
        <button className="btn" style={{ marginTop: 18 }} onClick={() => onSelect(selected)}>
          Weiter
        </button>
      ) : null}
    </div>
  );
}
