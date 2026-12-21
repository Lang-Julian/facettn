// Optional password protection for a result link.
//
// A plain result link is readable by anyone who holds it, by design: that is what
// makes it auditable. But links travel further than people expect. They sit in
// browser history, get synced to other devices and show up in chat previews, and
// the personal link may carry the wellbeing answers. Locking replaces the readable
// answers with ciphertext, so whoever finds the link sees nothing without the
// password.
//
// Still nothing leaves the device. The key is derived in the browser (PBKDF2,
// SHA-256, 600 000 iterations, the OWASP 2023 figure for this hash), the answers
// are sealed with AES-GCM, and the result goes into the URL fragment like any
// other link. There is no recovery: a forgotten password means the result is gone,
// because no copy exists anywhere else. The UI says so before anyone locks.
//
//   x1.<salt>.<iv>.<ciphertext>      all base64url, the plaintext is a normal payload

export const LOCK_PREFIX = 'x1.';
const ITERATIONS = 600_000;
export const MIN_PASSWORD_LENGTH = 8;

export class LockError extends Error {}

export function isLocked(fragment: string): boolean {
  return fragment.startsWith(LOCK_PREFIX);
}

function toB64url(bytes: Uint8Array): string {
  let bin = '';
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function fromB64url(text: string): Uint8Array {
  const b64 = text.replace(/-/g, '+').replace(/_/g, '/');
  const bin = atob(b64 + '='.repeat((4 - (b64.length % 4)) % 4));
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

async function deriveKey(password: string, salt: Uint8Array): Promise<CryptoKey> {
  const material = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(password.normalize('NFC')),
    'PBKDF2',
    false,
    ['deriveKey'],
  );
  return crypto.subtle.deriveKey(
    { name: 'PBKDF2', hash: 'SHA-256', salt: salt as BufferSource, iterations: ITERATIONS },
    material,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt'],
  );
}

export async function lockPayload(payload: string, password: string): Promise<string> {
  if (password.length < MIN_PASSWORD_LENGTH) {
    throw new LockError(`Das Passwort braucht mindestens ${MIN_PASSWORD_LENGTH} Zeichen.`);
  }
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const key = await deriveKey(password, salt);
  const sealed = new Uint8Array(
    await crypto.subtle.encrypt({ name: 'AES-GCM', iv: iv as BufferSource }, key, new TextEncoder().encode(payload)),
  );
  return `${LOCK_PREFIX}${toB64url(salt)}.${toB64url(iv)}.${toB64url(sealed)}`;
}

export async function unlockPayload(fragment: string, password: string): Promise<string> {
  const parts = fragment.slice(LOCK_PREFIX.length).split('.');
  if (!isLocked(fragment) || parts.length !== 3) {
    throw new LockError('Dieser Link ist unvollständig.');
  }
  let salt: Uint8Array, iv: Uint8Array, sealed: Uint8Array;
  try {
    [salt, iv, sealed] = parts.map(fromB64url);
  } catch {
    throw new LockError('Dieser Link ist beschädigt.');
  }
  try {
    const key = await deriveKey(password, salt);
    const plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: iv as BufferSource }, key, sealed as BufferSource);
    return new TextDecoder().decode(plain);
  } catch {
    // AES-GCM cannot tell a wrong password from a damaged link. The wrong password
    // is by far the likelier cause, so that is what the reader is told.
    throw new LockError('Das Passwort passt nicht.');
  }
}
