'use client';

// The questionnaire. Everything here happens on the device: answers live in React
// state and localStorage, and the result is encoded into a URL fragment at the end.
// There is no network call in this component, by design.
//
// Almost two hundred questions only feel short if nothing gets in the way: one tap
// per answer, a time estimate that learns the reader's own pace, a pause that
// survives closing the tab, and a small reward after every section (the stone
// gains its facets) that shows progress without showing results early.

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ITEMS, LIKERT_OPTIONS, PHQ4_OPTIONS } from '@/lib/seed/items';
import { BLOCK_META, DISCLAIMER_PRE_TEST, MOTIVATORS, PRIVACY_PROMISE, WELLBEING_INTRO } from '@/lib/content/copy';
import { RADAR_SCALES } from '@/lib/content/dimensions';
import { familyOf } from '@/lib/content/families';
import { encodePayload } from '@/lib/share/payload';
import { reconcileStoredState } from '@/lib/quiz/resume';
import LikertScale from './LikertScale';
import ChoiceScale from './ChoiceScale';
import Crystal from './Crystal';

const STORAGE_KEY = 'facettn:quiz:v2';

interface QuizState {
  answers: Record<string, number>;
  /** Milliseconds per answer, used for the pace estimate and one coarse median in the link. */
  times: Record<string, number>;
  index: number;
  wellbeing: 'pending' | 'accepted' | 'skipped';
  phase: 'intro' | 'questions' | 'motivator' | 'wellbeing-optin';
}

const CORE_FLOW = ITEMS.filter((i) => i.module === 'core');
const WELLBEING_FLOW = ITEMS.filter((i) => i.module === 'wellbeing');
const CORE_IDS = CORE_FLOW.map((i) => i.id);
const WELLBEING_IDS = WELLBEING_FLOW.map((i) => i.id);
const CORE_BLOCKS = [1, 2, 3, 4, 5, 6];

/** Planning figure until the reader's own pace is known. */
const DEFAULT_MS_PER_ITEM = 7000;
const PACE_SAMPLE = 8;

/** Which axes of the stone each section fills in. Order follows RADAR_SCALES. */
const BLOCK_AXES: Record<number, string[]> = {
  1: ['big5_E', 'big5_A'],
  2: ['big5_C', 'big5_N', 'big5_O'],
  3: ['adhs', 'autism'],
  4: ['dark'],
  5: ['att_secure'],
  6: ['hsp'],
};
const AXIS_FAMILIES = RADAR_SCALES.map((s) => familyOf(s.id));
/** A fixed, gently irregular shape: the milestone stone must not hint at any result. */
const MILESTONE_SHAPE = [70, 58, 66, 54, 72, 60, 68, 56, 64, 62];

const BLOCK_SIZE = new Map<number, number>();
for (const item of CORE_FLOW) BLOCK_SIZE.set(item.block, (BLOCK_SIZE.get(item.block) ?? 0) + 1);

const initialState: QuizState = { answers: {}, times: {}, index: 0, wellbeing: 'pending', phase: 'intro' };

function median(values: number[]): number | null {
  if (values.length === 0) return null;
  const s = [...values].sort((a, b) => a - b);
  const mid = Math.floor(s.length / 2);
  return s.length % 2 ? s[mid] : (s[mid - 1] + s[mid]) / 2;
}

function minutes(ms: number): number {
  return Math.max(1, Math.round(ms / 60000));
}

export default function QuizShell() {
  const router = useRouter();
  const [state, setState] = useState<QuizState>(initialState);
  const [hydrated, setHydrated] = useState(false);
  const [resumePrompt, setResumePrompt] = useState(false);
  const [confirmRestart, setConfirmRestart] = useState(false);
  const shownAt = useRef<number>(Date.now());
  // Focus follows the question. Without this, keyboard and screen-reader users
  // stay parked on the previous control and never hear the new item.
  const questionRef = useRef<HTMLHeadingElement>(null);
  const shouldFocus = useRef(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        // The stored index outlives deploys and may point into an item list that no
        // longer exists. reconcileStoredState returns a state that is completable
        // against the current questionnaire, or null.
        const restored = reconcileStoredState(JSON.parse(raw), CORE_IDS, WELLBEING_IDS);
        if (restored) {
          setState(restored);
          if (restored.index > 0) setResumePrompt(true);
        } else {
          localStorage.removeItem(STORAGE_KEY);
        }
      }
    } catch {
      try {
        localStorage.removeItem(STORAGE_KEY);
      } catch {
        /* storage unavailable */
      }
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      /* storage full or blocked: the quiz still works, only without resume */
    }
  }, [state, hydrated]);

  const flow = useMemo(
    () => (state.wellbeing === 'accepted' ? [...CORE_FLOW, ...WELLBEING_FLOW] : CORE_FLOW),
    [state.wellbeing],
  );
  const currentItem = flow[state.index];
  const currentBlock = currentItem?.block ?? 6;

  const msPerItem = useMemo(() => {
    const samples = Object.values(state.times).filter((t) => t > 0 && t < 60000);
    if (samples.length < PACE_SAMPLE) return DEFAULT_MS_PER_ITEM;
    return Math.min(12000, Math.max(2500, median(samples) ?? DEFAULT_MS_PER_ITEM));
  }, [state.times]);
  const remainingMin = minutes((flow.length - state.index) * msPerItem);

  const blockProgress = useMemo(() => {
    const map = new Map<number, { total: number; done: number }>();
    flow.forEach((item, i) => {
      const acc = map.get(item.block) ?? { total: 0, done: 0 };
      acc.total += 1;
      if (i < state.index) acc.done += 1;
      map.set(item.block, acc);
    });
    return map;
  }, [flow, state.index]);

  const finish = useCallback(
    (answers: Record<string, number>, times: Record<string, number>) => {
      const payload = encodePayload(answers, median(Object.values(times).filter((t) => t > 0)));
      try {
        localStorage.removeItem(STORAGE_KEY);
      } catch {
        /* ignore */
      }
      router.push(`/ergebnis#${payload}`);
    },
    [router],
  );

  const goBack = useCallback(() => {
    shownAt.current = Date.now();
    shouldFocus.current = true;
    setState((prev) => ({ ...prev, index: Math.max(0, prev.index - 1), phase: 'questions' }));
  }, []);

  // ← and Backspace go one question back, unless a text field has focus.
  useEffect(() => {
    if (state.phase !== 'questions' || resumePrompt) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key !== 'ArrowLeft' && e.key !== 'Backspace') return;
      const el = document.activeElement;
      if (el instanceof HTMLInputElement && el.type !== 'radio') return;
      // Inside the radio group ← moves between options. Leave that alone.
      if (e.key === 'ArrowLeft' && el instanceof HTMLInputElement) return;
      if (state.index === 0) return;
      e.preventDefault();
      goBack();
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [state.phase, state.index, resumePrompt, goBack]);

  function answer(value: number) {
    if (!currentItem) return;
    const answers = { ...state.answers, [currentItem.id]: value };
    const times = { ...state.times, [currentItem.id]: Date.now() - shownAt.current };
    const nextIndex = state.index + 1;
    const nextItem = flow[nextIndex];
    const coreDone = nextIndex >= CORE_FLOW.length && state.wellbeing !== 'accepted';
    const allDone = nextIndex >= flow.length;

    if (allDone || (coreDone && state.wellbeing === 'skipped')) {
      finish(answers, times);
      return;
    }
    if (coreDone && state.wellbeing === 'pending') {
      setState({ ...state, answers, times, index: nextIndex, phase: 'wellbeing-optin' });
      return;
    }
    if (nextItem && nextItem.block !== currentItem.block && currentItem.module === 'core') {
      setState({ ...state, answers, times, index: nextIndex, phase: 'motivator' });
      return;
    }
    shownAt.current = Date.now();
    shouldFocus.current = true;
    setState({ ...state, answers, times, index: nextIndex, phase: 'questions' });
  }

  function start(phase: QuizState['phase'] = 'questions') {
    shownAt.current = Date.now();
    shouldFocus.current = true;
    setState((p) => ({ ...p, phase }));
  }

  function restart() {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      /* ignore */
    }
    setResumePrompt(false);
    setConfirmRestart(false);
    setState(initialState);
  }

  useEffect(() => {
    if (state.phase === 'questions' && shouldFocus.current && questionRef.current) {
      shouldFocus.current = false;
      questionRef.current.focus({ preventScroll: true });
      window.scrollTo({ top: 0 });
    }
  });

  if (!hydrated) return <div className="quiz" aria-busy="true" />;

  // ---------- Coming back to a paused test ----------
  if (resumePrompt) {
    const done = state.index;
    const pct = Math.round((done / flow.length) * 100);
    return (
      <div className="quiz">
        <div className="resume-card enter">
          <span className="kicker">Willkommen zurück</span>
          <h2>Du warst bei Frage {done + 1} von {flow.length}.</h2>
          <p className="muted">
            Deine bisherigen Antworten liegen noch auf diesem Gerät. Für den Rest brauchst du etwa{' '}
            {minutes((flow.length - done) * msPerItem)} Minuten.
          </p>
          <div className="resume-bar" aria-hidden>
            <span style={{ width: `${pct}%` }} />
          </div>
          <p className="fine">{pct} % geschafft</p>
          <div className="btn-row" style={{ marginTop: 22 }}>
            <button
              className="btn"
              autoFocus
              onClick={() => {
                setResumePrompt(false);
                start(state.phase === 'intro' ? 'questions' : state.phase);
              }}
            >
              Weitermachen <span className="arrow" aria-hidden>→</span>
            </button>
            {confirmRestart ? (
              <button className="btn btn-ghost" onClick={restart}>
                Ja, alle Antworten löschen
              </button>
            ) : (
              <button className="link-quiet" onClick={() => setConfirmRestart(true)}>
                Von vorn beginnen
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  // ---------- Intro ----------
  if (state.phase === 'intro') {
    return (
      <div className="quiz">
        <div className="intro enter">
          <span className="kicker">Bevor es losgeht</span>
          <h1>Ein Profil in sechs Abschnitten.</h1>
          <p className="lede">{DISCLAIMER_PRE_TEST}</p>

          <div className="intro-facts">
            <div>
              <b>{CORE_FLOW.length}</b>
              <span>Aussagen</span>
            </div>
            <div>
              <b>~{minutes(CORE_FLOW.length * DEFAULT_MS_PER_ITEM)}</b>
              <span>Minuten</span>
            </div>
            <div>
              <b>0</b>
              <span>gespeicherte Daten</span>
            </div>
          </div>

          <div className="intro-rules">
            <div>
              <b>01</b>
              <span>Ein Tipp pro Aussage, du springst automatisch weiter. Mit „Zurück“ kannst du jede Antwort ändern.</span>
            </div>
            <div>
              <b>02</b>
              <span>Du kannst jederzeit aufhören. Dein Fortschritt bleibt auf diesem Gerät, auch wenn du den Tab schließt.</span>
            </div>
            <div>
              <b>03</b>
              <span>Der Test ist bewusst lang. Nur so lassen sich Facetten trennen, die ein kurzer Test in einen Topf wirft.</span>
            </div>
          </div>

          <button className="btn" onClick={() => start()}>
            Los geht’s <span className="arrow" aria-hidden>→</span>
          </button>

          <div className="card" style={{ marginTop: 34 }}>
            <h3 style={{ marginTop: 0 }}>{PRIVACY_PROMISE.headline}</h3>
            <ul className="check-list">
              {PRIVACY_PROMISE.points.map((p) => (
                <li key={p.slice(0, 24)}>{p}</li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    );
  }

  // ---------- Section finished ----------
  if (state.phase === 'motivator') {
    const lastBlock = flow[state.index - 1]?.block ?? 1;
    const meta = BLOCK_META[lastBlock];
    const collected = new Set(CORE_BLOCKS.filter((b) => b <= lastBlock).flatMap((b) => BLOCK_AXES[b]));
    const muted = RADAR_SCALES.map((s) => !collected.has(s.id));
    const nextBlock = currentItem?.block;
    const nextCount = nextBlock ? BLOCK_SIZE.get(nextBlock) ?? 0 : 0;
    return (
      <div className="quiz">
        <div className="milestone enter" role="status">
          <Crystal values={MILESTONE_SHAPE} families={AXIS_FAMILIES} muted={muted} size={240} />
          <span className="kicker">Abschnitt {meta.num} von 06 geschafft</span>
          <h2>{meta.name}</h2>
          <p>{MOTIVATORS[lastBlock]}</p>
          {nextBlock ? (
            <div className="next">
              Als Nächstes: <b>{BLOCK_META[nextBlock].name}</b>. {BLOCK_META[nextBlock].note} {nextCount} Aussagen,
              etwa {minutes(nextCount * msPerItem)} Minuten.
            </div>
          ) : null}
          <button className="btn" autoFocus onClick={() => start()}>
            Weiter <span className="arrow" aria-hidden>→</span>
          </button>
        </div>
      </div>
    );
  }

  // ---------- Optional wellbeing module ----------
  if (state.phase === 'wellbeing-optin') {
    return (
      <div className="quiz">
        <div className="optin enter">
          <span className="kicker">Hauptteil geschafft</span>
          <h1>Noch eine freiwillige Fragerunde.</h1>
          <p className="lede">{WELLBEING_INTRO}</p>
          <button
            className="btn"
            onClick={() => {
              shownAt.current = Date.now();
              shouldFocus.current = true;
              setState((p) => ({ ...p, wellbeing: 'accepted', phase: 'questions' }));
            }}
          >
            Ja, diese Fragen auch beantworten
          </button>
          <div style={{ textAlign: 'center', marginTop: 6 }}>
            <button className="link-quiet" onClick={() => finish(state.answers, state.times)}>
              Überspringen und zum Ergebnis
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!currentItem) return null;

  // ---------- Question ----------
  const options = currentItem.responseFormat === 'phq4' ? PHQ4_OPTIONS : LIKERT_OPTIONS;
  const isWellbeing = currentItem.module === 'wellbeing';
  const blocks = state.wellbeing === 'accepted' ? [...CORE_BLOCKS, 7] : CORE_BLOCKS;
  const overall = Math.round((state.index / flow.length) * 100);

  return (
    <div className="quiz">
      <div className="quiz-top">
        <div
          className="quiz-progress"
          role="progressbar"
          aria-valuenow={overall}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuetext={`${overall} Prozent, Frage ${state.index + 1} von ${flow.length}`}
          aria-label="Fortschritt"
        >
          {blocks.map((b) => {
            const bp = blockProgress.get(b);
            const pct = bp ? Math.round((bp.done / bp.total) * 100) : 0;
            return (
              <div key={b} className="seg" style={{ '--w': bp?.total ?? 1 } as React.CSSProperties}>
                <span style={{ width: `${pct}%` }} />
              </div>
            );
          })}
        </div>
        <div className="quiz-meta">
          <span>
            <b>{BLOCK_META[currentBlock]?.num}</b> {BLOCK_META[currentBlock]?.name}
          </span>
          <span aria-live="polite">noch ~{remainingMin} Min.</span>
        </div>
      </div>

      <div className="quiz-stage enter" key={currentItem.id}>
        {isWellbeing ? (
          <p className="quiz-context">Wie oft hat dich das in den letzten zwei Wochen beeinträchtigt?</p>
        ) : null}
        <h2 className="question" tabIndex={-1} ref={questionRef}>
          {currentItem.textDe}
        </h2>
        {currentItem.choice ? (
          <ChoiceScale
            name={currentItem.id}
            question={currentItem.textDe}
            optionA={currentItem.choice[1]}
            optionB={currentItem.choice[3]}
            value={state.answers[currentItem.id]}
            onSelect={answer}
          />
        ) : (
          <LikertScale
            name={currentItem.id}
            question={currentItem.textDe}
            options={options}
            value={state.answers[currentItem.id]}
            onSelect={answer}
          />
        )}
      </div>

      <div className="quiz-foot">
        {state.index > 0 ? (
          <button className="link-quiet" onClick={goBack}>
            ← Zurück
          </button>
        ) : (
          <span />
        )}
        <span className="tabular">
          {state.index + 1} / {flow.length}
        </span>
        <span className="saved">gesichert</span>
      </div>
    </div>
  );
}
