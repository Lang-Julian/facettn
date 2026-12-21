'use client';

// The door in front of a password-protected result. Unlocking happens in the
// browser, the password is never sent anywhere, and the URL keeps its locked form
// so the address bar and history never show the readable answers.

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { unlockPayload, LockError } from '@/lib/share/lock';

export default function LockGate({
  fragment,
  onUnlocked,
  title = 'Dieses Ergebnis ist geschützt',
  text = 'Für dieses Ergebnis wurde ein Passwort gesetzt. Es wird nur in deinem Browser geprüft und nirgendwohin geschickt.',
  compact = false,
}: {
  fragment: string;
  onUnlocked: (payload: string, password: string) => void;
  title?: string;
  text?: string;
  compact?: boolean;
}) {
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // A reload keeps the old scroll position, which would hide the door under the header.
  useEffect(() => {
    if (!compact) window.scrollTo(0, 0);
  }, [compact]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!password) return;
    setBusy(true);
    setError(null);
    try {
      const payload = await unlockPayload(fragment, password);
      onUnlocked(payload, password);
    } catch (err) {
      setError(err instanceof LockError ? err.message : 'Das hat nicht geklappt.');
      setBusy(false);
    }
  }

  return (
    <form className={compact ? 'lock-gate is-compact' : 'lock-gate enter'} onSubmit={submit}>
      {!compact ? (
        <div className="lock-icon" aria-hidden>
          <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" strokeWidth="1.6">
            <rect x="5" y="10.5" width="14" height="10" rx="2.5" />
            <path d="M8.5 10.5V7.8a3.5 3.5 0 0 1 7 0v2.7" />
          </svg>
        </div>
      ) : null}
      <h1 className={compact ? 'sr-only' : undefined}>{title}</h1>
      {!compact ? <p className="muted">{text}</p> : null}
      <label htmlFor="unlock-pw">Passwort</label>
      <div className="pw-field">
        <input
          id="unlock-pw"
          type={show ? 'text' : 'password'}
          value={password}
          autoComplete="current-password"
          autoFocus={!compact}
          onChange={(e) => setPassword(e.target.value)}
          aria-invalid={!!error}
          aria-describedby={error ? 'unlock-error' : undefined}
        />
        <button type="button" className="pw-toggle" onClick={() => setShow((s) => !s)} aria-pressed={show}>
          {show ? 'Verbergen' : 'Zeigen'}
        </button>
      </div>
      {error ? (
        <p id="unlock-error" role="alert" className="form-error">
          {error}
        </p>
      ) : null}
      <button className="btn" type="submit" disabled={!password || busy} style={{ marginTop: 16 }}>
        {busy ? 'Wird entschlüsselt …' : 'Öffnen'}
      </button>
      {!compact ? (
        <p className="fine" style={{ marginTop: 18 }}>
          Passwort vergessen? Dann lässt sich das Ergebnis nicht mehr öffnen, auch nicht von uns. Es existiert nur in
          diesem Link. <Link href="/test">Neuen Test starten</Link>
        </p>
      ) : null}
    </form>
  );
}
