'use client';

// The answer control. With almost two hundred questions, answering has to cost one
// tap or one keystroke, for everyone.
//
// - Native radios inside a fieldset: arrow keys move, the group is announced as a
//   group, and the legend carries the question so a screen reader repeats it with
//   every option instead of a generic "Antwort auswählen".
// - Number keys pick and advance at once.
// - A tap advances after a short beat, long enough to see the choice land.
// - Arrow keys never commit: exploring the options must be possible without
//   answering, so a "Weiter" button appears instead.
//
// Five-step questions are a horizontal row (thumb-sized targets even on a small
// phone, short visible labels, the full wording for screen readers). The four-step
// wellbeing format keeps a vertical list because its labels are long.

import { useEffect, useRef, useState } from 'react';

interface Option {
  value: number;
  label: string;
}

/** What fits under a dot on a phone. The full label stays the accessible name. */
const SHORT: Record<string, string> = {
  'trifft gar nicht zu': 'gar nicht',
  'trifft eher nicht zu': 'eher nicht',
  'teils/teils': 'teils',
  'trifft eher zu': 'eher ja',
  'trifft voll zu': 'voll',
};

/** Extremes slightly larger than the middle: the size carries the intensity. */
const DOT_SIZE = [46, 38, 32, 38, 46];

export default function LikertScale({
  name,
  question,
  options,
  value,
  onSelect,
}: {
  name: string;
  question: string;
  options: Option[];
  value?: number;
  onSelect: (value: number) => void;
}) {
  const [selected, setSelected] = useState<number | undefined>(value);
  const [committing, setCommitting] = useState(false);
  const byPointer = useRef(false);
  const horizontal = options.length === 5;

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const el = document.activeElement;
      if (el instanceof HTMLInputElement && el.type !== 'radio') return;
      if (el instanceof HTMLTextAreaElement) return;
      const n = Number(e.key);
      if (!Number.isInteger(n) || n < 1 || n > options.length) return;
      e.preventDefault();
      const option = options[n - 1];
      setSelected(option.value);
      setCommitting(true);
      setTimeout(() => onSelect(option.value), 160);
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [options, onSelect]);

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
    setTimeout(() => onSelect(v), 240);
  }

  const showNext = selected !== undefined && !committing;

  if (horizontal) {
    return (
      <div>
        <fieldset className="scale5" disabled={committing}>
          <legend className="sr-only">{question}</legend>
          <div className="scale5-row">
            {options.map((o, i) => (
              <label key={o.value} className={`scale5-opt${selected === o.value && committing ? ' is-picked' : ''}`}>
                <input
                  type="radio"
                  name={name}
                  value={o.value}
                  checked={selected === o.value}
                  onPointerDown={() => (byPointer.current = true)}
                  onChange={() => choose(o.value)}
                  aria-label={o.label}
                />
                <span aria-hidden className="scale5-dot" style={{ '--d': `${DOT_SIZE[i]}px` } as React.CSSProperties} />
                <span aria-hidden className="scale5-label">{SHORT[o.label] ?? o.label}</span>
                <kbd aria-hidden>{i + 1}</kbd>
              </label>
            ))}
          </div>
        </fieldset>
        <p className="quiz-hint" aria-hidden>
          Tasten <kbd>1</kbd> bis <kbd>5</kbd> antworten direkt, <kbd>←</kbd> geht zurück.
        </p>
        {showNext ? (
          <button className="btn" style={{ marginTop: 18 }} onClick={() => onSelect(selected)}>
            Weiter
          </button>
        ) : null}
      </div>
    );
  }

  return (
    <div>
      <fieldset className="scale-list" disabled={committing}>
        <legend className="sr-only">{question}</legend>
        {options.map((o, i) => (
          <label key={o.value} className="scale-list-opt">
            <input
              type="radio"
              name={name}
              value={o.value}
              checked={selected === o.value}
              onPointerDown={() => (byPointer.current = true)}
              onChange={() => choose(o.value)}
            />
            <span aria-hidden className="scale5-dot" />
            <span className="t">{o.label}</span>
            <kbd aria-hidden>{i + 1}</kbd>
          </label>
        ))}
      </fieldset>
      {showNext ? (
        <button className="btn" style={{ marginTop: 18 }} onClick={() => onSelect(selected)}>
          Weiter
        </button>
      ) : null}
    </div>
  );
}
