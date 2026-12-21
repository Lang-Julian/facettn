import { describe, expect, it } from 'vitest';
import { isLocked, lockPayload, LockError, unlockPayload, MIN_PASSWORD_LENGTH } from './lock';
import { extractPayload } from './payload';

const PAYLOAD = 'v3.1234512345.6.0120';

describe('password lock', () => {
  it('round-trips with the right password', async () => {
    const locked = await lockPayload(PAYLOAD, 'korrekt pferd batterie');
    expect(isLocked(locked)).toBe(true);
    expect(locked).not.toContain('12345');
    expect(await unlockPayload(locked, 'korrekt pferd batterie')).toBe(PAYLOAD);
  });

  it('rejects a wrong password', async () => {
    const locked = await lockPayload(PAYLOAD, 'richtiges-passwort');
    await expect(unlockPayload(locked, 'falsches-passwort')).rejects.toBeInstanceOf(LockError);
  });

  it('uses a fresh salt every time, so the same answers never give the same link', async () => {
    const a = await lockPayload(PAYLOAD, 'gleiches-passwort');
    const b = await lockPayload(PAYLOAD, 'gleiches-passwort');
    expect(a).not.toBe(b);
  });

  it('refuses passwords that are too short', async () => {
    await expect(lockPayload(PAYLOAD, 'x'.repeat(MIN_PASSWORD_LENGTH - 1))).rejects.toBeInstanceOf(LockError);
  });

  it('detects a tampered link', async () => {
    const locked = await lockPayload(PAYLOAD, 'richtiges-passwort');
    const tampered = locked.slice(0, -4) + (locked.endsWith('AAAA') ? 'BBBB' : 'AAAA');
    await expect(unlockPayload(tampered, 'richtiges-passwort')).rejects.toBeInstanceOf(LockError);
  });

  it('is accepted as a result link by extractPayload', async () => {
    const locked = await lockPayload(PAYLOAD, 'richtiges-passwort');
    expect(extractPayload(`https://x.de/ergebnis/#${locked}`)).toBe(locked);
  });
});
