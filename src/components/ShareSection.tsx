'use client';

// Keeping and sharing without a server: the link is the result.
//
// Three things live here, in the order people need them:
// 1. An image to post, drawn on the device. It shows the stone and the archetype,
//    never scores, never wellbeing answers, never a link.
// 2. The links. The personal one may hold the wellbeing answers, the share one
//    never does (stripWellbeing). A comparison always starts from the share link.
// 3. An optional password. Locking re-encrypts both links in the browser and
//    swaps the address bar to the locked form, so history and synced tabs only
//    ever hold ciphertext from then on.

import { useEffect, useMemo, useRef, useState } from 'react';
import { sitePath, siteUrl } from '@/lib/urls';
import { drawShareCard, canvasToBlob } from '@/lib/share/image';
import { lockPayload, MIN_PASSWORD_LENGTH } from '@/lib/share/lock';
import { stripWellbeing } from '@/lib/share/payload';
import type { FamilyKey } from '@/lib/content/families';

interface Locked {
  own: string;
  share: string;
}

export default function ShareSection({
  payload,
  hasWellbeing,
  archetype,
  crystal,
  initialPassword,
}: {
  payload: string;
  hasWellbeing: boolean;
  archetype: { nameDe: string; nameEn: string; descriptionDe: string } | null;
  crystal: { values: number[]; families: FamilyKey[] };
  /** Set when the page was opened through the password gate. */
  initialPassword?: string;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [copied, setCopied] = useState<string | null>(null);
  const [locked, setLocked] = useState<Locked | null>(null);
  const [lockOpen, setLockOpen] = useState(false);
  const [pw, setPw] = useState('');
  const [pw2, setPw2] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [busy, setBusy] = useState(false);
  const [lockError, setLockError] = useState<string | null>(null);
  const [canShareFiles, setCanShareFiles] = useState(false);

  const shareLink = useMemo(() => stripWellbeing(payload), [payload]);
  const ownUrl = siteUrl('/ergebnis', locked?.own ?? payload);
  const shareUrl = siteUrl('/ergebnis', locked?.share ?? shareLink);
  const compareHref = `${sitePath('/vergleich')}#${locked?.share ?? shareLink}`;

  // Opened through the gate: keep the protection on for the links shown here.
  useEffect(() => {
    if (!initialPassword) return;
    let cancelled = false;
    void Promise.all([lockPayload(payload, initialPassword), lockPayload(shareLink, initialPassword)]).then(
      ([own, share]) => {
        if (!cancelled) setLocked({ own, share });
      },
    );
    return () => {
      cancelled = true;
    };
  }, [initialPassword, payload, shareLink]);

  useEffect(() => {
    if (!archetype || !canvasRef.current) return;
    const site = `${window.location.host}${sitePath('/').replace(/\/$/, '')}`;
    drawShareCard(canvasRef.current, {
      values: crystal.values,
      families: crystal.families,
      name: archetype.nameDe,
      nameEn: archetype.nameEn,
      hook: archetype.descriptionDe,
      site,
    });
    try {
      const probe = new File([''], 'probe.png', { type: 'image/png' });
      setCanShareFiles(!!navigator.canShare?.({ files: [probe] }));
    } catch {
      setCanShareFiles(false);
    }
  }, [archetype, crystal]);

  async function copy(text: string, key: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(key);
      setTimeout(() => setCopied((c) => (c === key ? null : c)), 2200);
    } catch {
      /* clipboard blocked: the field below still allows manual copying */
    }
  }

  async function shareLinkNative() {
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'Facettn',
          text: archetype ? `Mein Archetyp: ${archetype.nameDe}` : 'Mein Facettn-Profil',
          url: shareUrl,
        });
        return;
      } catch {
        /* cancelled */
      }
    }
    void copy(shareUrl, 'share');
  }

  async function saveImage() {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const blob = await canvasToBlob(canvas);
    if (!blob) return;
    const file = new File([blob], 'facettn-profil.png', { type: 'image/png' });
    if (canShareFiles) {
      try {
        await navigator.share({ files: [file], title: 'Facettn' });
        return;
      } catch {
        /* cancelled or refused: fall through to download */
      }
    }
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'facettn-profil.png';
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  async function lock(e: React.FormEvent) {
    e.preventDefault();
    setLockError(null);
    if (pw.length < MIN_PASSWORD_LENGTH) {
      setLockError(`Bitte mindestens ${MIN_PASSWORD_LENGTH} Zeichen.`);
      return;
    }
    if (pw !== pw2) {
      setLockError('Die beiden Eingaben stimmen nicht überein.');
      return;
    }
    setBusy(true);
    try {
      const [own, share] = await Promise.all([lockPayload(payload, pw), lockPayload(shareLink, pw)]);
      setLocked({ own, share });
      // The readable form leaves the address bar. Earlier history entries stay
      // where they are, which the note below says plainly.
      window.history.replaceState(null, '', `#${own}`);
      setLockOpen(false);
      setPw('');
      setPw2('');
    } catch (err) {
      setLockError(err instanceof Error ? err.message : 'Das hat nicht geklappt.');
    } finally {
      setBusy(false);
    }
  }

  function unlock() {
    setLocked(null);
    window.history.replaceState(null, '', `#${payload}`);
  }

  return (
    <div className="share">
      {archetype ? (
        <div className="share-card">
          <h3>Als Bild</h3>
          <p>Dein Stein und dein Archetyp, ohne Werte und ohne Link. Wird auf deinem Gerät gezeichnet.</p>
          <canvas ref={canvasRef} className="share-preview" role="img" aria-label={`Teilbild: ${archetype.nameDe}`} />
          <button className="btn" onClick={saveImage}>
            {canShareFiles ? 'Bild teilen' : 'Bild speichern'}
          </button>
        </div>
      ) : null}

      <div className="share-card">
        <h3>Als Link</h3>
        <p>
          Es gibt kein Konto. Dein Ergebnis lebt nur in diesem Link. Speichere ihn als Lesezeichen, wenn du später
          wieder draufschauen willst.
        </p>

        <div className="link-block">
          <span className="link-label">Dein persönlicher Link</span>
          <div className="share-link">
            <input type="text" readOnly value={ownUrl} onFocus={(e) => e.currentTarget.select()} aria-label="Dein persönlicher Link" />
            <button className="btn btn-ghost" onClick={() => copy(ownUrl, 'own')}>
              {copied === 'own' ? 'Kopiert' : 'Kopieren'}
            </button>
          </div>
          {hasWellbeing ? <p className="fine">Enthält auch deine Antworten zum Wohlbefinden. Nur für dich.</p> : null}
        </div>

        <div className="link-block">
          <span className="link-label">Zum Weitergeben</span>
          <p className="fine" style={{ margin: '0 0 10px' }}>
            {hasWellbeing ? 'Ohne die Fragen zum Wohlbefinden. ' : ''}Wer den Link öffnet, sieht dein ganzes Profil.
          </p>
          <div className="share-actions">
            <button className="btn" onClick={shareLinkNative}>
              {copied === 'share' ? 'Link kopiert' : 'Link teilen'}
            </button>
            <a className="btn btn-ghost" href={compareHref}>
              Mit jemandem vergleichen
            </a>
          </div>
        </div>

        <div className="lock-block">
          {locked ? (
            <>
              <p className="lock-state">
                <span className="lock-dot" aria-hidden /> <strong>Mit Passwort geschützt.</strong> Dein Link und der Link zum
                Weitergeben sind jetzt verschlüsselt. Ohne Passwort zeigen sie nichts.
              </p>
              <p className="fine">
                Ältere Einträge im Verlauf deines Browsers können noch die ungeschützte Fassung enthalten. Lösch sie dort,
                wenn dir das wichtig ist.
              </p>
              <button className="link-quiet" onClick={unlock}>
                Schutz wieder entfernen
              </button>
            </>
          ) : lockOpen ? (
            <form onSubmit={lock} className="lock-form">
              <p className="fine" style={{ marginTop: 0 }}>
                Das Passwort wird nur auf diesem Gerät verwendet. <strong>Vergisst du es, ist das Ergebnis weg.</strong> Es
                gibt keine Kopie, aus der es sich wiederherstellen ließe.
              </p>
              <label htmlFor="lock-pw">Passwort</label>
              <div className="pw-field">
                <input
                  id="lock-pw"
                  type={showPw ? 'text' : 'password'}
                  autoComplete="new-password"
                  value={pw}
                  onChange={(e) => setPw(e.target.value)}
                  minLength={MIN_PASSWORD_LENGTH}
                />
                <button type="button" className="pw-toggle" onClick={() => setShowPw((s) => !s)} aria-pressed={showPw}>
                  {showPw ? 'Verbergen' : 'Zeigen'}
                </button>
              </div>
              <label htmlFor="lock-pw2">Noch einmal</label>
              <input
                id="lock-pw2"
                className="pw-single"
                type={showPw ? 'text' : 'password'}
                autoComplete="new-password"
                value={pw2}
                onChange={(e) => setPw2(e.target.value)}
              />
              {lockError ? (
                <p role="alert" className="form-error">
                  {lockError}
                </p>
              ) : null}
              <div className="btn-row" style={{ marginTop: 16 }}>
                <button className="btn" type="submit" disabled={busy}>
                  {busy ? 'Wird verschlüsselt …' : 'Links schützen'}
                </button>
                <button type="button" className="link-quiet" onClick={() => setLockOpen(false)}>
                  Abbrechen
                </button>
              </div>
            </form>
          ) : (
            <button className="lock-open" onClick={() => setLockOpen(true)}>
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden>
                <rect x="5" y="10.5" width="14" height="10" rx="2.5" />
                <path d="M8.5 10.5V7.8a3.5 3.5 0 0 1 7 0v2.7" />
              </svg>
              <span>
                <b>Mit Passwort schützen</b>
                <span>Optional. Dann zeigt der Link ohne Passwort nichts.</span>
              </span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
